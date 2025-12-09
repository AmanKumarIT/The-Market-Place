export const itemStatus = (item) => {
  const bids = item.bids ? item.bids.length : 0;
  const lastBid = bids > 0 ? item.bids[bids - 1] : null;
  const amount = lastBid ? lastBid.amount : item.startingPrice ?? 0;
  const winner = lastBid ? lastBid.username : "";
  return { bids, amount, winner };
};
