import React, { useState, useEffect, useContext } from "react";
import PropTypes from "prop-types";
import { itemStatus } from "../utils/itemStatus";
import { formatTime, formatMoney } from "../utils/formatString";
import { ModalsContext } from "../contexts/ModalsContext";
import { ModalTypes } from "../utils/modalTypes";

export const Item = ({ item }) => {
  const { openModal } = useContext(ModalsContext);

  const [primaryImageSrc, setPrimaryImageSrc] = useState("");
  const [bids, setBids] = useState(0);
  const [amount, setAmount] = useState(item.startingPrice);
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const status = itemStatus(item);
    setBids(status.bids);
    setAmount(formatMoney(item.currency, status.amount));
  }, [item]);

  useEffect(() => {
    const updateTimer = () => {
      // Check if auction has started
      if (!item.auctionStarted || !item.endTime) {
        setTimeLeft("No bids yet");
        return;
      }

      // Check if auction is completed
      if (item.isCompleted) {
        setTimeLeft("Auction Ended");
        return;
      }

      const now = Date.now();
      const endTime = new Date(item.endTime).getTime();
      const remaining = endTime - now;

      if (remaining > 0) {
        setTimeLeft(formatTime(remaining));
        requestAnimationFrame(updateTimer);
      } else {
        setTimeLeft("Auction Ended");
      }
    };

    requestAnimationFrame(updateTimer);
  }, [item.endTime, item.auctionStarted, item.isCompleted]);

  useEffect(() => {
    if (item.primaryImage) {
      import(`../assets/${item.primaryImage}.png`)
        .then((src) => {
          setPrimaryImageSrc(src.default);
        })
        .catch((err) => {
          console.error("Failed to load image:", item.primaryImage, err);
          setPrimaryImageSrc(null);
        });
    }
  }, [item.primaryImage]);

  return (
    <div className="col">
      <div className="card h-100" onClick={() => openModal(ModalTypes.ITEM, item)}>
        <img
          src={primaryImageSrc}
          className="card-img-top"
          alt={item.title}
        />
        <div className="card-body">
          <h5 className="title">{item.title}</h5>
          <h6 className="card-subtitle mb-2 text-body-secondary">{item.subtitle}</h6>
        </div>
        <ul className="list-group list-group-flush">
          <li className="list-group-item"><strong>{amount}</strong></li>
          <li className="list-group-item">
            {item.isCompleted && item.winner ? (
              <span>Winner: <strong>{item.winner.username}</strong></span>
            ) : (
              <span>{bids} bids · {timeLeft}</span>
            )}
          </li>
        </ul>
      </div>
    </div>
  );
};

Item.propTypes = {
  item: PropTypes.shape({
    startingPrice: PropTypes.number.isRequired,
    currency: PropTypes.string.isRequired,
    endTime: PropTypes.object.isRequired,
    primaryImage: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    subtitle: PropTypes.string.isRequired,
  })
}
