import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { formatTime, formatMoney } from "../utils/formatString";
import { itemStatus } from "../utils/itemStatus";

export const Row = ({ item }) => {
  const [amount, setAmount] = useState(item.startingPrice);
  const [bids, setBids] = useState(0);
  const [winner, setWinner] = useState("");
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const status = itemStatus(item);
    setAmount(formatMoney('$', status.amount));
    setBids(status.bids);
    setWinner(status.winner);
  }, [item]);

  useEffect(() => {
    const updateTimer = () => {
      const now = Date.now();
      const endTime = new Date(item.endTime).getTime();
      const remaining = endTime - now;

      if (remaining > 0) {
        setTimeLeft(formatTime(remaining));
        requestAnimationFrame(updateTimer);
      } else {
        setTimeLeft("Item Ended");
      }
    };

    requestAnimationFrame(updateTimer);
  }, [item.endTime]);

  return (
    <tr>
      <td>{item._id}</td>
      <td>{item.title}</td>
      <td>{amount}</td>
      <td>{bids}</td>
      <td>{winner}</td>
      <td>{timeLeft}</td>
      <td>
        {/* Admin actions can be re-implemented here */}
      </td>
    </tr>
  );
};

Row.propTypes = {
  item: PropTypes.object
}
