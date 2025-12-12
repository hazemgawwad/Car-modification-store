import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./SellerOrders.css";

const SellerOrders = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) return;

      try {
        const response = await axios.get(
          "http://localhost:5000/api/Orders/GetOrdersBySeller",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.data.status) {
          setOrders(response.data.object);
        }
      } catch (error) {
        console.error("Error fetching seller orders:", error);
      }
    };

    fetchOrders();
  }, []);

  const getStatusLabel = (status) => {
    switch (status) {
      case 0:
        return "Pending";
      case 1:
        return "Out for Delivery";
      case 2:
        return "Canceled";
      default:
        return "Unknown";
    }
  };

  return (
    <div className="seller-orders-container">
      <h2>Seller Orders</h2>
      <p className="orders-note">
        * Note: If a product is returned, its value will be subtracted from the order total.
      </p>
      <table className="orders-table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer ID</th>
            <th>Total Price</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>{order.id}</td>
              <td>{order.customerId}</td>
              <td>{order.totalPrice}EGP</td>
              <td>{getStatusLabel(order.status)}</td>
              <td>
                <Link to={`/seller/order/${order.id}`} className="view-link">
                  View invoice
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SellerOrders;
