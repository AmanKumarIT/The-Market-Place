import mongoose from 'mongoose';

const bidSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true }, // Store username for easier display
    amount: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now }
});

const itemSchema = new mongoose.Schema({
    title: { type: String, required: true },
    subtitle: { type: String },
    description: { type: String },
    startingPrice: { type: Number, required: true },
    currentPrice: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    endTime: { type: Date }, // Set when first bid is placed (24 hours from firstBidTime)
    firstBidTime: { type: Date }, // Timestamp of the first bid
    auctionStarted: { type: Boolean, default: false }, // True when first bid is placed
    isCompleted: { type: Boolean, default: false }, // True when auction ends and winner is determined
    winner: {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        username: { type: String },
        winningBid: { type: Number }
    },
    primaryImage: { type: String },
    imageUrl: { type: String },
    bids: [bidSchema],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

export default mongoose.model('Item', itemSchema);
