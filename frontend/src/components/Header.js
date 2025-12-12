import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaHeart,
  FaSearch,
  FaShoppingCart,
  FaUser,
  FaSignOutAlt,
  FaBell,
} from "react-icons/fa";
import "./Header.css";
import logo from "./img/logo-white.png";

const Header = () => {
  const [userFullName, setUserFullName] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userId, setUserId] = useState(null);
  const [cartItemCount, setCartItemCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();

  const fetchCartItems = useCallback(async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) return;

      const response = await axios.get("http://localhost:5000/api/Carts", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data && response.data.object) {
        const totalQuantity = response.data.object.reduce(
          (sum, item) => sum + item.quantity,
          0
        );
        setCartItemCount(totalQuantity);
      }
    } catch (error) {
      console.error("Error fetching cart items:", error.response?.data || error.message);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const token = localStorage.getItem("authToken");
      const storedUserId = localStorage.getItem("userId");
      if (!token || !storedUserId) return;

      const response = await axios.get(
        `http://localhost:5000/api/Notifications/${storedUserId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data && response.data.object) {
        setNotifications(response.data.object);
        const unreadCount = response.data.object.filter((n) => !n.isRead).length;
        setUnreadNotifications(unreadCount);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error.response?.data || error.message);
    }
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("userFullName");
    const storedRole = localStorage.getItem("userRole");
    const storedUserId = localStorage.getItem("userId");

    if (storedUser) setUserFullName(storedUser);
    if (storedRole) setUserRole(storedRole);
    if (storedUserId) setUserId(storedUserId);

    if (storedRole === "Customer") {
      fetchCartItems();
    }

    if (storedRole === "Seller" || storedRole === "Customer") {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [fetchCartItems, fetchNotifications]);

  const handleLogout = () => {
    localStorage.clear();
    setUserFullName(null);
    setUserRole(null);
    setUserId(null);
    setCartItemCount(0);
    setNotifications([]);
    setUnreadNotifications(0);
    navigate("/signin");
  };

  const handleSearch = useCallback(async (e) => {
    const query = e.target.value;
    setSearchTerm(query);

    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const response = await axios.get(
        `http://localhost:5000/api/Product/Filter?name=${query}`
      );
      setSearchResults(response.data.object || []);
    } catch (error) {
      console.error("Search error:", error.response?.data || error.message);
    }
  }, []);

  const markNotificationAsRead = async (notificationId, event) => {
    if (event) event.stopPropagation();
    try {
      const token = localStorage.getItem("authToken");
      if (!token) return;

      await axios.put(
        `http://localhost:5000/api/Notifications/${notificationId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
      );
      setUnreadNotifications((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Error marking notification as read:", error.response?.data || error.message);
    }
  };

  const formatNotificationTime = (createdAt) => {
    const date = new Date(createdAt);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <header className="header-container">
      <div className="header-top">
        <Link to="/" className="logo">
          <img src={logo} alt="Car Parts Logo" className="logo-image" />
          <span>CAR CLINIC</span>
        </Link>

        <div className="search-container">
          <div className="search-input-container">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="      Search products..."
              className="search-input"
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
          {searchResults.length > 0 && (
            <div className="search-results">
              {searchResults.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="search-result-item"
                >
                  <img
                    src={
                      product.imagePath
                        ? `http://localhost:5000/${product.imagePath}`
                        : "/default-image.jpg"
                    }
                    alt={product.name}
                  />
                  <span>{product.name}</span>
                  <span className="product-price">${product.price}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="user-actions">
          {userRole === "Seller" && (
            <Link to="/seller" className="seller-home-tab">
              Home
            </Link>
          )}

          {userFullName && (userRole === "Customer" || userRole === "Seller") && (
            <div className="notifications-container">
              <button
                className="notifications-btn"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <FaBell className="notification-icon" />
                <span className="notification-text">Notifications</span>
                {unreadNotifications > 0 && (
                  <span className="notification-count">{unreadNotifications}</span>
                )}
              </button>
              {showNotifications && (
                <div className="notifications-dropdown">
                  <div className="notifications-header">
                    <h4>Notifications</h4>
                    <button
                      className="close-notifications"
                      onClick={() => setShowNotifications(false)}
                    >
                      ×
                    </button>
                  </div>
                  <div className="notifications-list">
                    {notifications.length === 0 ? (
                      <div className="no-notifications">No notifications</div>
                    ) : (
                      notifications.slice(0, 10).map((notification) => (
                        <div
                          key={notification.id}
                          className={`notification-item ${
                            !notification.isRead ? "unread" : ""
                          }`}
                        >
                          <div className="notification-content">
                            <div className="notification-message">{notification.message}</div>
                            <div className="notification-time">
                              {formatNotificationTime(notification.createdAt)}
                            </div>
                          </div>
                          <div className="notification-actions">
                            {!notification.isRead && (
                              <>
                                <button
                                  className="mark-read-btn"
                                  onClick={(e) =>
                                    markNotificationAsRead(notification.id, e)
                                  }
                                  title="Mark as read"
                                >
                                  Mark as Read
                                </button>
                                <div className="notification-dot"></div>
                              </>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {userFullName ? (
            <div className="user-dropdown">
              <button className="user-btn">
                <FaUser className="user-icon" />
                <span>{userFullName.split(" ")[0]}</span>
              </button>
              <div className="dropdown-content">
                <Link to="/profile">Profile</Link>
                {userRole === "Customer" && <Link to="/wishlist">Wishlist</Link>}
                <button onClick={handleLogout} className="logout-btn">
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            </div>
          ) : (
            <Link to="/signin" className="sign-in-btn">
              <FaUser className="user-icon" />
              <span>Sign In</span>
            </Link>
          )}

          {userRole === "Customer" && (
            <Link to="/cart" className="cart-btn">
              <FaShoppingCart className="cart-icon" />
              Cart
              {cartItemCount > 0 && (
                <span className="cart-count">{cartItemCount}</span>
              )}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
