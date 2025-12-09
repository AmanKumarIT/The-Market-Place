import React, { useState, useEffect, useContext } from "react";
import PropTypes from "prop-types";
import ReactDOM from "react-dom";
import { itemStatus } from "../utils/itemStatus";
import { formatMoney } from "../utils/formatString";
import { ModalsContext } from "../contexts/ModalsContext";
import { AuthContext } from "../contexts/AuthContext";
import { ModalTypes } from "../utils/modalTypes";
import axios from 'axios';

const Modal = ({ type, title, children }) => {
  const { closeModal, currentModal } = useContext(ModalsContext);

  if (type !== currentModal) return null;

  return ReactDOM.createPortal(
    <div
      className="modal fade show"
      style={{ display: "block" }}
      onClick={closeModal}
    >
      <div
        className="modal-dialog modal-dialog-centered modal-dialog-scrollable"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">{title}</h5>
            <button className="btn-close" onClick={closeModal} />
          </div>
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
};

Modal.propTypes = {
  type: PropTypes.string,
  title: PropTypes.string,
  children: PropTypes.arrayOf(PropTypes.element)
}

const ItemModal = () => {
  const { activeItem, openModal, closeModal } = useContext(ModalsContext);
  const { user } = useContext(AuthContext);
  const [secondaryImageSrc, setSecondaryImageSrc] = useState("");
  const minIncrease = 1;
  const [bid, setBid] = useState();
  const [valid, setValid] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [minBid, setMinBid] = useState("-.--");

  useEffect(() => {
    if (activeItem.imageUrl) {
      setSecondaryImageSrc(activeItem.imageUrl);
    } else if (activeItem.secondaryImage) {
      import(`../assets/${activeItem.secondaryImage}.png`).then((src) => {
        setSecondaryImageSrc(src.default)
      })
    }
  }, [activeItem])

  useEffect(() => {
    // const status = itemStatus(activeItem);
    // setMinBid(formatMoney(activeItem.currency || '$', status.amount + minIncrease));
    if (activeItem && activeItem.currentPrice) {
      setMinBid(formatMoney('$', activeItem.currentPrice + minIncrease));
    }
  }, [activeItem]);

  const delayedClose = () => {
    setTimeout(() => {
      closeModal();
      setFeedback("");
      setValid("");
    }, 1000);
  };

  const handleSubmitBid = async () => {
    setIsSubmitting(true);

    if (new Date(activeItem.endTime) < new Date()) {
      setFeedback("Sorry, this item has ended!");
      setValid("is-invalid");
      delayedClose();
      setIsSubmitting(false);
      return;
    }

    if (!user) {
      setFeedback("You must be logged in to bid!");
      setValid("is-invalid");
      setTimeout(() => {
        openModal(ModalTypes.SIGN_UP);
        setIsSubmitting(false);
        setValid("");
      }, 1000)
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(bid)) {
      setFeedback("Please enter a valid monetary amount!");
      setValid("is-invalid");
      setIsSubmitting(false);
      return;
    }

    const amount = parseFloat(bid);

    if (amount <= activeItem.currentPrice) {
      setFeedback("Bid must be higher than current price!");
      setValid("is-invalid");
      setIsSubmitting(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/items/${activeItem._id}/bid`, { amount }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setValid("is-valid");
      delayedClose();
    } catch (error) {
      setFeedback(error.response?.data?.message || "Error placing bid");
      setValid("is-invalid");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setBid(e.target.value);
    setIsSubmitting(false);
    setValid("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !isSubmitting) {
      handleSubmitBid();
    }
  };

  return (
    <Modal type={ModalTypes.ITEM} title={activeItem.title}>
      <div className="modal-body">
        <p>{activeItem.description}</p>
        <img src={secondaryImageSrc} className="img-fluid" alt={activeItem.title} />
      </div>
      <div className="modal-footer justify-content-start">
        <div className="input-group mb-2">
          <span className="input-group-text">$</span>
          <input
            className={`form-control ${valid}`}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
          />
          <button
            type="submit"
            className="btn btn-primary"
            onClick={handleSubmitBid}
            disabled={isSubmitting}
          >
            Submit bid
          </button>
          <div className="invalid-feedback">{feedback}</div>
        </div>
        <label className="form-label">Enter {minBid} or more</label>
      </div>
    </Modal>
  );
};

const SignUpModal = () => {
  const { closeModal } = useContext(ModalsContext);
  const { login, register } = useContext(AuthContext);
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [valid, setValid] = useState("");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async () => {
    let res;
    if (isLogin) {
      res = await login(email, password);
    } else {
      res = await register(username, email, password);
    }

    if (res.success) {
      setValid("is-valid");
      setTimeout(() => {
        closeModal();
        setValid("");
        setFeedback("");
      }, 1000);
    } else {
      setFeedback(res.message);
      setValid("is-invalid");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <Modal type={ModalTypes.SIGN_UP} title={isLogin ? "Login" : "Sign up"}>
      <div className="modal-body">
        <form onSubmit={(e) => e.preventDefault()}>
          {!isLogin && (
            <div className="form-floating mb-3">
              <input
                id="username-input"
                type="text"
                className={`form-control`}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <label>Username</label>
            </div>
          )}
          <div className="form-floating mb-3">
            <input
              id="email-input"
              type="email"
              className={`form-control ${valid}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <label>Email</label>
          </div>
          <div className="form-floating mb-3">
            <input
              id="password-input"
              type="password"
              className={`form-control ${valid}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <label>Password</label>
            <div className="invalid-feedback">{feedback}</div>
          </div>
        </form>
        <p className="text-center">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <a href="#" onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Sign up" : "Login"}
          </a>
        </p>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={closeModal}>
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          onClick={handleSubmit}
        >
          {isLogin ? "Login" : "Sign up"}
        </button>
      </div>
    </Modal>
  );
};

export { ItemModal, SignUpModal };
