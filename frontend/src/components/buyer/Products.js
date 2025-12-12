import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaHeart, FaCartPlus, FaSort, FaFilter } from "react-icons/fa";
import { Link } from "react-router-dom";
import ChatToggleButton from "./ChatToggleButton";
import "./Products.css";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortOption, setSortOption] = useState("default");

  useEffect(() => {
    // Fetch products
    axios
      .get("http://localhost:5000/api/Product/GetAllProducts")
      .then((response) => {
        const productsData = response.data.object;
        setProducts(productsData);
        setFilteredProducts(productsData);
        
        // Extract unique categories
        const uniqueCategories = Array.from(
          new Set(productsData.map(product => product.productCategory?.name))
        ).filter(Boolean);
        setCategories(uniqueCategories);
        
        setLoading(false);
      })
      .catch((err) => {
        setError("Failed to load products.");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    // Apply filters and sorting whenever dependencies change
    let result = [...products];
    
    // Apply category filter
    if (selectedCategory !== "all") {
      result = result.filter(
        product => product.productCategory?.name === selectedCategory
      );
    }
    
    // Apply sorting
    switch (sortOption) {
      case "price-low-high":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-high-low":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating-high-low":
        result.sort((a, b) => {
          // Put unrated products at the bottom
          if (a.rate === null && b.rate === null) return 0;
          if (a.rate === null) return 1;
          if (b.rate === null) return -1;
          return b.rate - a.rate;
        });
        break;
      case "rating-low-high":
        result.sort((a, b) => {
          // Put unrated products at the bottom
          if (a.rate === null && b.rate === null) return 0;
          if (a.rate === null) return 1;
          if (b.rate === null) return -1;
          return a.rate - b.rate;
        });
        break;
      default:
        // Default sorting (no change)
        break;
    }
    
    setFilteredProducts(result);
  }, [products, selectedCategory, sortOption]);

  const addToCart = async (e, productId) => {
    e.preventDefault();
    e.stopPropagation();
    setLoading(true);

    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      alert("You must be logged in to add items to the cart.");
      setLoading(false);
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/api/Carts",
        { productId, quantity: 1 },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      alert("Product added to cart successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add product to cart");
    } finally {
      setLoading(false);
    }
  };

  const addToWishlist = async (e, productId) => {
    e.preventDefault();
    e.stopPropagation();
    setLoading(true);

    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      alert("You must be logged in to add items to the wishlist.");
      setLoading(false);
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/api/WishLists",
        { productId, quantity: 1 },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      alert("Product added to wishlist successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add product to wishlist");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-4">Loading products...</div>;
  if (error) return <div className="p-4 text-red-500">{error}</div>;

  return (
    <div className="products-container">
      {/* Filters and Sorting Controls */}
      <div className="filters-container">
        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        
        <div className="filter-group">
          <FaSort className="filter-icon" />
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="filter-select"
          >
            <option value="default">Default Sorting</option>
            <option value="price-low-high">Price: Low to High</option>
            <option value="price-high-low">Price: High to Low</option>
            <option value="rating-high-low">Rating: High to Low</option>
            <option value="rating-low-high">Rating: Low to High</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      <section className="products-grid">
        {filteredProducts.map((product) => (
          <div key={product.id} className="product-card">
            <Link to={`/product/${product.id}`}>
              <img
                src={product.imagePath ? `http://localhost:5000/${product.imagePath}` : "default-image.png"}
                alt={product.name}
                className="product-image"
              />
              <h3 className="product-title">{product.name}</h3>
              <div className="product-meta">
                <p className="product-price">{product.price} EGP</p>
                
              </div>
            </Link>
            <div className="product-actions">
              <button
                onClick={(e) => addToCart(e, product.id)}
                disabled={loading}
                className="add-to-cart-btn"
              >
                <FaCartPlus /> ADD TO CART
              </button>
              <button
                onClick={(e) => addToWishlist(e, product.id)}
                disabled={loading}
                className="wishlist-btn"
              >
                <FaHeart />
              </button>
            </div>
          </div>
        ))}
      </section>
      
      {filteredProducts.length === 0 && (
        <div className="no-products">No products match your filters.</div>
      )}
      
      <ChatToggleButton />
    </div>
  );
};

export default Products;