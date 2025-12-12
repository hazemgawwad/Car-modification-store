import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { FaHeart, FaCartPlus } from "react-icons/fa";
import ChatToggleButton from "./ChatToggleButton";
import "./Home.css";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRecommendedProducts = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) return;

    try {
      const recommendationRes = await axios.get(
        `http://localhost:5000/api/Recommendations/getRecommended?userId=${userId}`
      );

      const recommendedIds = recommendationRes.data;
      const productPromises = recommendedIds.map((id) =>
        axios.get(`http://localhost:5000/api/Product/${id}`)
      );

      const productResponses = await Promise.all(productPromises);
      const fetchedProducts = productResponses.map((res) => res.data.object);
      setProducts(fetchedProducts);
    } catch (error) {
      console.error("Error fetching recommended products:", error);
    }
  };

  useEffect(() => {
    fetchRecommendedProducts();
  }, []);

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

  return (
    <div className="home-container">
      <section className="hero-section">
        <h1>CAR PARTS</h1>
        <p>Find the right parts for your car</p>
        <Link to="/products" className="shop-now-btn">
          SHOP NOW
        </Link>
      </section>

      <section className="brands-section">
        <h2>Our Brands</h2>
        <div className="brands-grid">
          <img
            src={require("../img/cars-logo/di0cq7w-70cadc15-f188-4520-b4ff-6232da74f5c5.webp")}
            alt="BMW"
          />
          <img
            src={require("../img/cars-logo/250px-Michelin_(2017).svg.webp")}
            alt="Tesla"
          />
          <img
            src={require("../img/cars-logo/c7fd25ffa3f64b8086cd6a8349509f9a.webp")}
            alt="Cupra"
          />
        
        </div>
      </section>

      <section className="features-section">
        <div className="feature-card">
          <h3>Variety of Parts</h3>
          <p>Filters, Switches, Lights, Engine Parts, Exhaust Systems, and more</p>
        </div>
        <div className="feature-card">
          <h3>Competitive Pricing</h3>
          <p>Quality parts at prices that fit your budget</p>
        </div>
        <div className="feature-card">
          <h3>24/7 Support</h3>
          <p>Always available to help with any questions</p>
        </div>
      </section>

      <section className="buyerhome-products-section">
        <h2>Our model think you'd like</h2>
        <div className="buyerhome-products-grid">
          {products.map((product) => (
            <div key={product.id} className="buyerhome-product-card">
              <Link to={`/product/${product.id}`}>
                <img
                  src={`http://localhost:5000/${product.imagePath}`}
                  alt={product.name}
                />
                <h3>{product.name}</h3>
                <p className="buyerhome-price">{product.price} EGP</p>
                <div className="buyerhome-product-actions">
                  <button
                    onClick={(e) => addToCart(e, product.id)}
                    disabled={loading}
                    className="buyerhome-add-to-cart"
                  >
                    <FaCartPlus /> ADD TO CART
                  </button>
                  <button
                    onClick={(e) => addToWishlist(e, product.id)}
                    disabled={loading}
                    className="buyerhome-wishlist-btn"
                  >
                    <FaHeart />
                  </button>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 👇 Chatbot Floating Button */}
      <ChatToggleButton />
    </div>
  );
};

export default Home;
