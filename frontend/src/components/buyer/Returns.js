import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import axios from "axios";
import "./Profile.css";

const Returns = () => {
  const [refundItems, setRefundItems] = useState([]);
  const [error, setError] = useState("");
  const [userRole, setUserRole] = useState("");

  useEffect(() => {
    const role = localStorage.getItem("userRole");
    if (role) setUserRole(role.toLowerCase());

    const fetchRefunds = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setError("Unauthorized: No token found.");
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5000/api/Refund/RefundsByUser",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.data.status) {
          const items = response.data.object.flatMap(refund =>
            refund.refundItem.map(item => ({
              ...item,
              status: refund.status,
              date: refund.createdAt,
            }))
          );
          setRefundItems(items);
        } else {
          setError("Failed to fetch refunds.");
        }
      } catch (err) {
        setError("Error loading refund data.");
      }
    };

    fetchRefunds();
  }, []);

  const getStatusText = (status) => {
    switch (status) {
      case 0: return "Pending";
      case 1: return "Approved";
      case 2: return "Rejected";
      default: return "Unknown";
    }
  };

  // Role-based tab visibility
  const showOrdersTab = userRole !== "seller" && userRole !== "admin";
  const showReturnsTab = userRole !== "admin";

  return (
    <div className="profile-container">
      <aside className="sidebar">
      <h1 className="account-title">Account</h1>
        <ul>
          {showOrdersTab && (
            <li>
              <NavLink to="/orders" className={({ isActive }) => (isActive ? "active" : "")}>
                Orders
              </NavLink>
            </li>
          )}
          {showReturnsTab && (
            <li>
              <NavLink to="/returns" className={({ isActive }) => (isActive ? "active" : "")}>
                Returns
              </NavLink>
            </li>
          )}
          <li>
            <NavLink to="/profile" className={({ isActive }) => (isActive ? "active" : "")}>
              Account Settings
            </NavLink>
          </li>
        </ul>
      </aside>

      <main className="profile-content">
        <h2>Your Returned Products</h2>

        {error && <p className="error">{error}</p>}

        {refundItems.length === 0 ? (
          <p>No returned products found.</p>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Seller</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {refundItems.map((item) => (
                <tr key={item.id}>
                  <td>{item.product.name}</td>
                  <td>${item.product.price}</td>
                  <td>{item.quantity}</td>
                  <td>{item.seller?.fullName || "N/A"}</td>
                  <td>{getStatusText(item.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </div>
  );
};

export default Returns;
