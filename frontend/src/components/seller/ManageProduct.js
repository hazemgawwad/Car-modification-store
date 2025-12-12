import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./ManageProduct.css";

const ManageProduct = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setError("No authentication token found!");
        return;
      }

      const response = await axios.get("http://localhost:5000/api/Product", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (Array.isArray(response.data.object)) {
        setProducts(response.data.object);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setError("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem("authToken");
      await axios.delete(`http://localhost:5000/api/Product/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setProducts((prevProducts) =>
        prevProducts.filter((product) => product.id !== id)
      );
    } catch (error) {
      console.error("Error deleting product:", error);
      setError("Failed to delete product");
    }
  };

  return (
    <div className="manage-products-container">
      <h2>Manage Products</h2>

      {loading && <p className="info-text">Loading products...</p>}
      {error && <p className="error-text">{error}</p>}

      {products.length === 0 && !loading ? (
        <p className="info-text">No products available.</p>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <div key={product.id} className="product-card">
              {product.imagePath && (
                <img
                  src={`http://localhost:5000/${product.imagePath}`}
                  alt={product.name}
                  className="product-image"
                />
              )}
              <h3>{product.name}</h3>
              
              <div className="product-actions">
               
              <button
                  className="update-btn"
                  onClick={() => navigate(`/seller/update-product/${product.id}`)}
                >
                  Update
                </button>
                 <button
                  className="delete-btn"
                  onClick={() => handleDelete(product.id)}
                >
                  Delete
                </button>
               
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageProduct;
