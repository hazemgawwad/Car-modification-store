import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Cart.css";

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shippingAddress, setShippingAddress] = useState("");

  useEffect(() => {
    fetchCartItems();
  }, []);

  const fetchCartItems = async () => {
    setLoading(true);
    const token = localStorage.getItem("authToken");

    if (!token) {
      alert("You must be logged in to view the cart.");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get("http://localhost:5000/api/Carts", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data && response.data.object) {
        setCartItems(response.data.object);
      } else {
        setCartItems([]);
      }
    } catch (error) {
      console.error("Error fetching cart items:", error);
      alert("Failed to load cart items.");
    }
    setLoading(false);
  };

  const removeFromCart = async (productId) => {
    const token = localStorage.getItem("authToken");

    try {
      await axios.delete(`http://localhost:5000/api/Carts/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCartItems(cartItems.filter((item) => item.productId !== productId));
    } catch (error) {
      console.error("Error removing item:", error);
      alert("Failed to remove item from cart.");
    }
  };

  const handleCheckout = async () => {
    if (!shippingAddress) {
      alert("Please enter a shipping address.");
      return;
    }

    const token = localStorage.getItem("authToken");

    try {
      await axios.post(
        "http://localhost:5000/api/Orders/Checkout",
        { shippingAddress },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Checkout successful!");
      setCartItems([]);
      setShippingAddress("");
    } catch (error) {
      console.error("Error during checkout:", error);
      alert("Checkout failed. Please try again.");
    }
  };

  // Calculate total price
  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);
  };

  const subtotal = calculateSubtotal();

  return (
    <div className="cart-container">
      <h2 className="cart-title">Shopping Cart</h2>
      {loading ? (
        <p className="cart-loading-message">Loading cart items...</p>
      ) : cartItems.length === 0 ? (
        <p className="cart-empty-message">Your cart is empty.</p>
      ) : (
        <div className="cart-content">
          <div className="cart-grid">
            {cartItems.map((item) => (
              <div key={item.productId} className="cart-card">
                <img
                  src={`http://localhost:5000/${item.product?.imagePath || "default-image.jpg"}`}
                  alt={item.product?.name || "Product"}
                  className="cart-card-image"
                />
                <div className="cart-card-info">
                  <h3 className="cart-card-title">{item.product?.name}</h3>
                  <p className="cart-card-price">{item.product?.price}EGP</p>
                  <p className="cart-card-quantity">Quantity: {item.quantity}</p>
                </div>
                <button className="cart-remove-button" onClick={() => removeFromCart(item.productId)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
          <div className="cart-checkout-section">
            <h3>Order Summary</h3>
            
            <div className="cart-pricing-row">
              <span className="cart-label">Subtotal ({cartItems.length} item)</span>
              <span className="cart-value"> {subtotal.toFixed(2)}EGP</span>
            </div>
            
            <div className="cart-pricing-row">
              <span className="cart-label">Shipping Fee</span>
              <span className="cart-free-shipping">FREE</span>
            </div>
            
            <div className="cart-divider"></div>
            
            <div className="cart-total-row">
              <span className="cart-label">Total</span>
              <span className="cart-value"> {subtotal.toFixed(2)}EGP</span>
            </div>
            
            <div className="cart-vat-note">(Inclusive of VAT)</div>
            
            <input
              type="text"
              placeholder="Enter shipping address"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              className="cart-shipping-input"
            />
            
            <button className="cart-checkout-button" onClick={handleCheckout}>
              CHECKOUT
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
