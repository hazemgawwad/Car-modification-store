import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Admin.css";

const Admin = () => {
  const [orders, setOrders] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState({});
  const [activeTab, setActiveTab] = useState("orders");
  const [orderFilter, setOrderFilter] = useState("all");
  const [refundFilter, setRefundFilter] = useState("all");
  const itemsPerPage = 5;

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("authToken");

      if (!token) {
        setError("Unauthorized. No token found.");
        return;
      }

      try {
        setLoading(prev => ({ ...prev, table: true }));
        
        if (activeTab === "orders") {
          const ordersResponse = await axios.get("http://localhost:5000/api/Orders", {
            headers: { Authorization: `Bearer ${token}` },
          });
          
          if (ordersResponse.data.status) {
            setOrders(ordersResponse.data.object);
          } else {
            setError("Failed to load orders");
          }
        } else {
          const refundsResponse = await axios.get("http://localhost:5000/api/Refund", {
            headers: { Authorization: `Bearer ${token}` },
          });
          
          if (refundsResponse.data.status) {
            setRefunds(refundsResponse.data.object);
          } else {
            setError("Failed to load refund requests");
          }
        }
      } catch (err) {
        console.error(err);
        setError("An error occurred while fetching data");
      } finally {
        setLoading(prev => ({ ...prev, table: false }));
      }
    };

    fetchData();
  }, [activeTab]);

  const statusOptions = [
    { value: 0, label: "Pending" },
    { value: 1, label: "Shipped" },
    { value: 2, label: "Canceled" }
  ];

  const refundStatusOptions = [
    { value: 0, label: "Pending" },
    { value: 1, label: "Approved" },
    { value: 2, label: "Rejected" }
  ];

  const handleStatusChange = async (orderId, newStatus) => {
    const token = localStorage.getItem("authToken");
    
    try {
      setLoading(prev => ({ ...prev, [`order-${orderId}`]: true }));
      
      const response = await axios.put(
        `http://localhost:5000/api/Orders/OrderStatus?OrderId=${orderId}&status=${newStatus}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.status) {
        setOrders(orders.map(order => 
          order.id === orderId ? { ...order, status: newStatus } : order
        ));
      } else {
        setError(response.data.object || "Failed to update order status");
      }
    } catch (err) {
      console.error("Status update error:", err);
      setError(err.response?.data?.object || "Order status update failed");
    } finally {
      setLoading(prev => ({ ...prev, [`order-${orderId}`]: false }));
    }
  };

  const handleRefundStatusChange = async (refundId, newStatus) => {
    const token = localStorage.getItem("authToken");
    
    try {
      setLoading(prev => ({ ...prev, [`refund-${refundId}`]: true }));
      
      const response = await axios.put(
        `http://localhost:5000/api/Refund/RefundStatus?status=${newStatus}&refundId=${refundId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.status) {
        setRefunds(refunds.map(refund => 
          refund.id === refundId ? { ...refund, status: newStatus } : refund
        ));
      } else {
        setError(response.data.object || "Failed to update refund status");
      }
    } catch (err) {
      console.error("Refund update error:", err);
      setError(err.response?.data?.object || "Refund status update failed");
    } finally {
      setLoading(prev => ({ ...prev, [`refund-${refundId}`]: false }));
    }
  };

  const filteredOrders = orderFilter === "all" 
    ? orders 
    : orders.filter(order => order.status === parseInt(orderFilter));

  const filteredRefunds = refundFilter === "all" 
    ? refunds 
    : refunds.filter(refund => refund.status === parseInt(refundFilter));

  const currentItems = activeTab === "orders" 
    ? filteredOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
    : filteredRefunds.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const totalPages = activeTab === "orders" 
    ? Math.ceil(filteredOrders.length / itemsPerPage)
    : Math.ceil(filteredRefunds.length / itemsPerPage);

  const getStatusClass = (status) => {
    switch(status) {
      case 0: return 'status-pending';
      case 1: return 'status-approved';
      case 2: return 'status-rejected';
      default: return '';
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError("")} className="dismiss-error">×</button>
        </div>
      )}

      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === "orders" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("orders");
            setCurrentPage(1);
          }}
        >
          Orders
        </button>
        <button
          className={`tab-btn ${activeTab === "refunds" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("refunds");
            setCurrentPage(1);
          }}
        >
          Refunds
        </button>
      </div>

      {loading.table ? (
        <div className="loading">Loading data...</div>
      ) : (
        <>
          <div className="filter-controls">
            <span>Filter by status:</span>
            <select
              value={activeTab === "orders" ? orderFilter : refundFilter}
              onChange={(e) => {
                if (activeTab === "orders") {
                  setOrderFilter(e.target.value);
                } else {
                  setRefundFilter(e.target.value);
                }
                setCurrentPage(1);
              }}
              className="filter-select"
            >
              <option value="all">All</option>
              {(activeTab === "orders" ? statusOptions : refundStatusOptions).map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="table-responsive">
            {activeTab === "orders" ? (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    
                    <th>Customer ID</th>
                    <th>Shipping Address</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentItems.length > 0 ? (
                    currentItems.map((order) => (
                      <tr key={`order-${order.id}`}>
                        <td>#{order.id}</td>
                        
                        <td>{order.customerId}</td>
                        <td>{order.shippingAddress || "N/A"}</td>
                        <td>
                          <div className={`status-badge ${getStatusClass(order.status)}`}>
                            {statusOptions.find(o => o.value === order.status)?.label || 'Unknown'}
                          </div>
                        </td>
                        <td>
                          <select
                            value={order.status}
                            onChange={(e) => handleStatusChange(order.id, parseInt(e.target.value))}
                            className={`status-select status-${order.status}`}
                            disabled={loading[`order-${order.id}`]}
                          >
                            {statusOptions.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          {loading[`order-${order.id}`] && <span className="loading-spinner"></span>}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="no-data">No orders found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Refund ID</th>
                    <th>Customer</th>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentItems.length > 0 ? (
                    currentItems.map((refund) => (
                      <tr key={`refund-${refund.id}`}>
                        <td>#{refund.id}</td>
                        <td>{refund.customer?.fullName || 'N/A'}</td>
                        <td>{refund.refundItem?.[0]?.product?.name || 'N/A'}</td>
                        <td>{refund.refundItem?.[0]?.quantity || 'N/A'}</td>
                        <td>${refund.totalPrice?.toFixed(2) || '0.00'}</td>
                        <td>
                          <div className={`status-badge ${getStatusClass(refund.status)}`}>
                            {refundStatusOptions.find(o => o.value === refund.status)?.label || 'Unknown'}
                          </div>
                        </td>
                        <td>
                          <select
                            value={refund.status}
                            onChange={(e) => handleRefundStatusChange(refund.id, parseInt(e.target.value))}
                            className={`status-select status-${refund.status}`}
                            disabled={loading[`refund-${refund.id}`]}
                          >
                            {refundStatusOptions.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          {loading[`refund-${refund.id}`] && <span className="loading-spinner"></span>}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="no-data">No refund requests found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className="pagination-btn"
                disabled={currentPage === 1}
              >
                Previous
              </button>
              
              {Array.from({ length: totalPages }).map((_, index) => (
                <button
                  key={`page-${index}`}
                  onClick={() => setCurrentPage(index + 1)}
                  className={`pagination-btn ${currentPage === index + 1 ? 'active' : ''}`}
                >
                  {index + 1}
                </button>
              ))}
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className="pagination-btn"
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Admin;