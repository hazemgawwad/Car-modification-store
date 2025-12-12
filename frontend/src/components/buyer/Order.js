import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import "./Orders.css";

const Order = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [refundStatus, setRefundStatus] = useState("");
  const [loadingItemId, setLoadingItemId] = useState(null);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      const token = localStorage.getItem("authToken");

      if (!token) {
        setError("Unauthorized: No token provided");
        return;
      }

      try {
        const response = await axios.get(
          `http://localhost:5000/api/Orders/${orderId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.data.status) {
          setOrder(response.data.object);
        } else {
          setError("Failed to fetch order details.");
        }
      } catch (err) {
        setError("Error fetching order details.");
      }
    };

    fetchOrderDetails();
  }, [orderId]);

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

  const handleRefund = async (item) => {
    const token = localStorage.getItem("authToken");

    if (!token) {
      setError("Unauthorized: No token provided");
      return;
    }

    setLoadingItemId(item.id);
    setRefundStatus("");
    setError("");

    try {
      const response = await axios.post(
        "http://localhost:5000/api/Refund",
        {
          orderId: order.id,
          refundItems: {
            orderProductId: item.id,
            quantity: item.quantity,
            reason: "", // Empty reason (optional)
          },
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.status) {
        setRefundStatus(`Refund submitted for product: ${item.productName}`);
      } else {
        setError("Failed to submit refund request.");
      }
    } catch (err) {
      console.error("Refund error:", err);
      setError("Error submitting refund request.");
    } finally {
      setLoadingItemId(null);
    }
  };

  if (error) return <p className="error">{error}</p>;
  if (!order) return <p>Loading order details...</p>;

  return (
    <div className="profile-container">
      <aside className="sidebar">
        <ul>
          <li>
            <Link to="/orders">Back to Orders</Link>
          </li>
        </ul>
      </aside>
      <main className="profile-content">
        <h2>Order Details (ID: {order.id})</h2>
        <p className="texts"><strong>Total Price:</strong> ${order.totalPrice}</p>
        <p className="texts"><strong>Status:</strong> {getStatusText(order.status)}</p>
        <p className="texts"><strong>Shipping Address:</strong> {order.shippingAddress}</p>

        <h3>Order Items</h3>
        <table className="orders-table">
          <thead>
            <tr>
              <th>Product Name</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Refund</th>
            </tr>
          </thead>
          <tbody>
            {order.orderProduct.map((item) => (
              <tr key={item.id}>
                <td>{item.productName}</td>
                <td>{item.price}EGP</td>
                <td>{item.quantity}</td>
                <td>
                  <button
                    type="button"
                    disabled={loadingItemId === item.id}
                    onClick={() => handleRefund(item)}
                  >
                    {loadingItemId === item.id ? "Refunding..." : "Refund"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {refundStatus && <p className="success">{refundStatus}</p>}
        {error && <p className="error">{error}</p>}
      </main>
    </div>
  );
};

export default Order;
