import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./Orders.css";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem("authToken");

      if (!token) {
        setError("Unauthorized: No token provided");
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5000/api/Orders/GetOrderByCustomer",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.data.status) {
          setOrders(response.data.object);
        } else {
          setError("Failed to fetch orders");
        }
      } catch (err) {
        setError("Error fetching orders");
      }
    };

    fetchOrders();
  }, []);

  const getStatusText = (status) => {
    switch (status) {
      case 0:
        return "Pending";
      case 1:
        return "Out for Delivery";
      case 2:
        return "Delivered";
      default:
        return "Unknown";
    }
  };

  return (
    <div className="profile-container">
      <aside className="sidebar">
      <h1 className="account-title">Account</h1>
        <ul>
          <li>
            <Link to="/orders">Orders</Link>
          </li>
          <li>
            <Link to="/returns">Returns</Link>
          </li>
          <li>
            <Link to="/profile">Account Settings</Link>
          </li>
        </ul>
      </aside>
      <main className="profile-content">
        <h2>Your Orders</h2>
        <p className="orders-note">
        * Note: If a product is returned, its value will be subtracted from the order total.
      </p>
        {error && <p className="error">{error}</p>}
        <table className="orders-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Total Price</th>
              <th>Status</th>
              <th>Shipping Address</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.length > 0 ? (
              orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.totalPrice}EGP</td>
                  <td>{getStatusText(order.status)}</td>
                  <td>{order.shippingAddress}</td>
                  <td>
                    <Link to={`/order/${order.id}`} className="view-order-btn">
                      View Details
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5">No orders found</td>
              </tr>
            )}
          </tbody>
        </table>
      </main>
    </div>
  );
};

export default Orders;
