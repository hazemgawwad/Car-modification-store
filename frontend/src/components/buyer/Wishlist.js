import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./Wishlist.css";

const Wishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    setLoading(true);
    const token = localStorage.getItem("authToken");

    if (!token) {
      setError("You must be logged in to view your wishlist.");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get("http://localhost:5000/api/WishLists", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data && response.data.object) {
        setWishlistItems(response.data.object);
      } else {
        setWishlistItems([]);
      }
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      setError("Try adding to the wishlist?");
    }
    setLoading(false);
  };

  const removeFromWishlist = async (productId) => {
    const token = localStorage.getItem("authToken");

    try {
      await axios.delete(`http://localhost:5000/api/WishLists/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setWishlistItems(wishlistItems.filter((item) => item.productId !== productId));
    } catch (error) {
      console.error("Error removing item from wishlist:", error);
    }
  };

  const addToCart = async (productId) => {
    const token = localStorage.getItem("authToken");

    try {
      const response = await axios.post(
        "http://localhost:5000/api/Carts",
        { productId, quantity: 1 },
        { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } }
      );

      if (response.data.status) {
        alert("Item added to cart successfully!");
      } else {
        alert("Failed to add item to cart.");
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      alert("Error adding item to cart.");
    }
  };

  return (
    <div className="wishlist">
      <div className="wishlist-container">
        <h2 className="wishlist-title">My Wishlist</h2>
        {loading ? (
          <p>Loading wishlist...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : wishlistItems.length === 0 ? (
          <p>Your wishlist is empty.</p>
        ) : (
          <div className="wishlist-grid">
            {wishlistItems.map((item) => (
              <div key={item.productId} className="wishlist-item">
                <img src={`http://localhost:5000/${item.product?.imagePath || "default.jpg"}`} alt={item.product?.name} />
                <div className="wishlist-details">
                  <h3>{item.product?.name}</h3>
                  <p>Price: ${item.product?.price}</p>
                  <div className="wishlist-actions">
                    <Link to={`/product/${item.productId}`} className="view-button">View</Link>
                    <button onClick={() => removeFromWishlist(item.productId)} className="remove-button">Remove</button>
                    <button onClick={() => addToCart(item.productId)} className="cart-button">Add to Cart</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
