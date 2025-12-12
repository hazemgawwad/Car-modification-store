import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "./SellerOrder.css";

const SellerOrder = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [, setStatus] = useState("");

  useEffect(() => {
    const fetchOrderDetails = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) return;

      try {
        const response = await axios.get(
          `http://localhost:5000/api/Orders/${orderId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.data.status) {
          setOrder(response.data.object);
          setStatus(response.data.object.status);
        }
      } catch (error) {
        console.error("Error fetching order details:", error);
      }
    };

    fetchOrderDetails();
  }, [orderId]);

  

  return (
    
    <div className="seller-order-container">
       <p className="orders-note">
        * Note: If a product is returned, its value will be subtracted from the order total.
      </p>
      <h2>Order invoice</h2>
      {order ? (
        <div>
          <p><strong>Order ID:</strong> {order.id}</p>
          <p><strong>Customer ID:</strong> {order.customerId}</p>
          <p><strong>Total Price:</strong>{order.totalPrice} EGP</p>
          <p><strong>Shipping Address:</strong> {order.shippingAddress}</p>

          <h3>Products</h3>
          <ul>
            {order.orderProduct.map((product) => (
              <li key={product.productId}>
                {product.productName} - {product.price} $x {product.quantity}
              </li>
            ))}
          </ul>

        
        </div>
      ) : (
        <p>Loading order details...</p>
      )}
    </div>
  );
};

export default SellerOrder;
