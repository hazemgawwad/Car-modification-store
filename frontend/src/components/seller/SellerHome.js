import React from 'react';
import { Link } from 'react-router-dom';
import './SellerHome.css';

const SellerHome = () => {
  return (
    <div className="seller-home-container">
      <h1 className="seller-home-title">Welcome, Seller!</h1>
      <div className="seller-dashboard">
        <div className="dashboard-card">
          <h2>Manage Products</h2>
          <p>Add, edit, or remove your products.</p>
          <Link to="/seller/manage-products" className="dashboard-link">
            Go to Manage Products
          </Link>
        </div>
        <div className="dashboard-card">
          <h2>Add New Product</h2>
          <p>Quickly add a new product to your store.</p>
          <Link to="/seller/add-product" className="dashboard-link">
            Add a Product
          </Link>
        </div>
        <div className="dashboard-card">
          <h2>View Orders</h2>
          <p>Track and manage customer orders.</p>
          <Link to="/seller/orders" className="dashboard-link">
            View Orders
          </Link>
        </div>
        <div className="dashboard-card">
          <h2>Sales Analytics</h2>
          <p>View sales performance and analytics.</p>
          <Link to="/seller/analytics" className="dashboard-link">
            View Analytics
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SellerHome;
