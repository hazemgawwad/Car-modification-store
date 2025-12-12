import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import "./SalesAnalytics.css";

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff7f50", "#a4de6c"];

const SalesAnalytics = () => {
  const [orders, setOrders] = useState([]);
  const [totalSales, setTotalSales] = useState(0);
  const [averageOrderValue, setAverageOrderValue] = useState(0);
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) return;

      try {
        const response = await axios.get("http://localhost:5000/api/Orders/GetOrdersBySeller", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.status) {
          const fetchedOrders = response.data.object || [];
          setOrders(fetchedOrders);
          analyzeSales(fetchedOrders);
        }
      } catch (error) {
        console.error("Error fetching sales data:", error);
      }
    };

    const analyzeSales = (orders) => {
      const validOrders = orders.filter(order => order.totalPrice > 0);
      const total = validOrders.reduce((sum, order) => sum + order.totalPrice, 0);
      const avg = validOrders.length ? total / validOrders.length : 0;

      const productMap = {};
      validOrders.forEach(order => {
        order.orderProduct.forEach(item => {
          if (item.quantity > 0) {
            if (!productMap[item.productId]) {
              productMap[item.productId] = {
                name: item.productName,
                quantity: 0,
                revenue: 0
              };
            }
            productMap[item.productId].quantity += item.quantity;
            productMap[item.productId].revenue += item.price * item.quantity;
          }
        });
      });

      const sortedProducts = Object.values(productMap).sort((a, b) => b.revenue - a.revenue);
      setTotalSales(total);
      setAverageOrderValue(avg);
      setTopProducts(sortedProducts.slice(0, 5));
    };

    fetchOrders();
  }, []);

  return (
    <div className="sales-analytics">
      <h2>Sales Analytics</h2>
      <div className="analytics-summary">
        <div className="metric-card">
          <h4>Total Sales</h4>
          <p>${totalSales.toFixed(2)}</p>
        </div>
        <div className="metric-card">
          <h4>Total Orders</h4>
          <p>{orders.filter(order => order.totalPrice > 0).length}</p>
        </div>
        <div className="metric-card">
          <h4>Avg. Order Value</h4>
          <p>${averageOrderValue.toFixed(2)}</p>
        </div>
      </div>

      <div className="charts-section">
        <div className="chart-container">
          <h3>Revenue by Top Products</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topProducts}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h3>Top Products Sales Share</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={topProducts}
                dataKey="quantity"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                fill="#82ca9d"
                label
              >
                {topProducts.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="top-products">
        <h3>Top Products Table</h3>
        {topProducts.length === 0 ? (
          <p>No sales yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity Sold</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((product, index) => (
                <tr key={index}>
                  <td>{product.name}</td>
                  <td>{product.quantity}</td>
                  <td>${product.revenue.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default SalesAnalytics;
