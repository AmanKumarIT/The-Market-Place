import express from 'express';
import Item from '../models/Item.js';
import User from '../models/User.js';
import Winner from '../models/Winner.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// Middleware to verify token
const auth = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'No token, authorization denied' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        req.user = decoded;
        next();
    } catch (e) {
        res.status(400).json({ message: 'Token is not valid' });
    }
};

// Get all items
router.get('/', async (req, res) => {
    try {
        const items = await Item.find().sort({ endTime: 1 });
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get single item
router.get('/:id', async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);
        if (!item) return res.status(404).json({ message: 'Item not found' });
        res.json(item);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create Item (Optional, for seeding/admin)
router.post('/', auth, async (req, res) => {
    try {
        const newItem = new Item({
            ...req.body,
            currentPrice: req.body.startingPrice,
            createdBy: req.user.id
        });
        const item = await newItem.save();
        res.json(item);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Place Bid
router.post('/:id/bid', auth, async (req, res) => {
    try {
        const { amount } = req.body;
        const item = await Item.findById(req.params.id);

        if (!item) return res.status(404).json({ message: 'Item not found' });
        if (item.isCompleted) return res.status(400).json({ message: 'Auction has ended' });

        const now = new Date();

        // Check if this is the first bid
        const isFirstBid = !item.auctionStarted || item.bids.length === 0;

        if (isFirstBid) {
            // First bid - start the 24-hour timer
            if (amount < item.startingPrice) {
                return res.status(400).json({ message: 'Bid must be at least the starting price' });
            }

            item.firstBidTime = now;
            item.endTime = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours from now
            item.auctionStarted = true;
        } else {
            // Subsequent bid - check if within 24-hour window
            if (now > new Date(item.endTime)) {
                return res.status(400).json({ message: 'Auction ended' });
            }

            if (amount <= item.currentPrice) {
                return res.status(400).json({ message: 'Bid must be higher than current price' });
            }
        }

        const newBid = {
            user: req.user.id,
            username: req.user.username,
            amount,
            timestamp: now
        };

        item.bids.push(newBid);
        item.currentPrice = amount;
        await item.save();

        // Emit socket event
        req.io.emit('bidUpdate', {
            itemId: item._id,
            currentPrice: item.currentPrice,
            bids: item.bids,
            lastBid: newBid,
            endTime: item.endTime,
            auctionStarted: item.auctionStarted
        });

        res.json(item);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Finalize Expired Auctions
router.post('/finalize-expired', async (req, res) => {
    try {
        const now = new Date();

        // Find all items that have ended but not yet finalized
        const expiredItems = await Item.find({
            auctionStarted: true,
            isCompleted: false,
            endTime: { $lte: now }
        });

        const results = [];

        for (const item of expiredItems) {
            if (item.bids && item.bids.length > 0) {
                // Find the highest bid (last bid should be highest due to validation)
                const highestBid = item.bids.reduce((max, bid) =>
                    bid.amount > max.amount ? bid : max
                    , item.bids[0]);

                // Update item with winner
                item.winner = {
                    userId: highestBid.user,
                    username: highestBid.username,
                    winningBid: highestBid.amount
                };
                item.isCompleted = true;
                await item.save();

                // Create Winner record
                const winnerRecord = new Winner({
                    itemId: item._id,
                    itemTitle: item.title,
                    winnerId: highestBid.user,
                    winnerUsername: highestBid.username,
                    winningBid: highestBid.amount,
                    auctionEndTime: item.endTime
                });
                await winnerRecord.save();

                results.push({
                    itemId: item._id,
                    itemTitle: item.title,
                    winner: highestBid.username,
                    winningBid: highestBid.amount
                });

                // Emit socket event for auction completion
                if (req.io) {
                    req.io.emit('auctionCompleted', {
                        itemId: item._id,
                        winner: item.winner,
                        isCompleted: true
                    });
                }
            } else {
                // No bids, just mark as completed
                item.isCompleted = true;
                await item.save();
            }
        }

        res.json({
            message: `Finalized ${expiredItems.length} auctions`,
            results
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

export default router;
