import mongoose from 'mongoose';

const winnerSchema = new mongoose.Schema({
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    itemTitle: { type: String, required: true },
    winnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    winnerUsername: { type: String, required: true },
    winningBid: { type: Number, required: true },
    auctionEndTime: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Winner', winnerSchema);
