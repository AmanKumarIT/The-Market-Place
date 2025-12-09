import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { ItemsContext } from "./ItemsContext";
import axios from 'axios';
import io from 'socket.io-client';

export const ItemsProvider = ({ children }) => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/items');
        setItems(res.data);
      } catch (err) {
        console.error("Error fetching items:", err);
      }
    };

    fetchItems();

    // Setup Socket.IO connection
    const socket = io('http://localhost:5000');

    socket.on('connect', () => {
      console.log('Connected to socket server');
    });

    // Listen for bid updates
    socket.on('bidUpdate', (data) => {
      setItems(prevItems =>
        prevItems.map(item =>
          item._id === data.itemId
            ? {
              ...item,
              currentPrice: data.currentPrice,
              bids: data.bids,
              endTime: data.endTime,
              auctionStarted: data.auctionStarted
            }
            : item
        )
      );
    });

    // Listen for auction completions
    socket.on('auctionCompleted', (data) => {
      setItems(prevItems =>
        prevItems.map(item =>
          item._id === data.itemId
            ? {
              ...item,
              isCompleted: data.isCompleted,
              winner: data.winner
            }
            : item
        )
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <ItemsContext.Provider value={{ items }}>{children}</ItemsContext.Provider>
  );
};

ItemsProvider.propTypes = {
  children: PropTypes.object
}
