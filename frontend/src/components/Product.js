import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { FaHeart, FaStar } from "react-icons/fa";
import "./Product.css";

// Star Rating Component for displaying ratings
const StarDisplay = ({ rating, size = "1rem" }) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  
  for (let i = 1; i <= 5; i++) {
    if (i <= fullStars) {
      stars.push(
        <FaStar 
          key={i} 
          style={{ color: "#ffc107", fontSize: size }} 
        />
      );
    } else if (i === fullStars + 1 && hasHalfStar) {
      stars.push(
        <div key={i} style={{ position: "relative", display: "inline-block" }}>
          <FaStar style={{ color: "#e4e5e9", fontSize: size }} />
          <FaStar 
            style={{ 
              color: "#ffc107", 
              fontSize: size,
              position: "absolute",
              left: 0,
              top: 0,
              clipPath: "inset(0 50% 0 0)"
            }} 
          />
        </div>
      );
    } else {
      stars.push(
        <FaStar 
          key={i} 
          style={{ color: "#e4e5e9", fontSize: size }} 
        />
      );
    }
  }
  
  return <div className="star-display">{stars}</div>;
};

// Interactive Star Rating Component for input
const StarRating = ({ rating, onRatingChange, size = "1.5rem" }) => {
  const [hover, setHover] = useState(0);

  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <FaStar
          key={star}
          className="star"
          style={{
            color: star <= (hover || rating) ? "#ffc107" : "#e4e5e9",
            fontSize: size,
            cursor: "pointer",
            transition: "color 0.2s ease"
          }}
          onClick={() => onRatingChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
        />
      ))}
    </div>
  );
};

const Product = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState(null);
  const [rateValue, setRateValue] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  
  // Use useRef to track if interaction has been logged for this product ID
  const interactionLoggedRef = useRef(new Set());

  const fetchProduct = useCallback(async () => {
    try {
      const token = localStorage.getItem("authToken");
      const userId = localStorage.getItem("userId");

      let url = `http://localhost:5000/api/Product/${id}`;
      if (token && userId) {
        url += `?userId=${userId}`;
      }

      const response = await axios.get(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      setProduct(response.data.object);
    } catch (error) {
      console.error("Error fetching product:", error);
      setError("Failed to load product details.");
    }
  }, [id]);

  const fetchReviews = useCallback(async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) return;

      // Use the ProductRate endpoint from the controller
      const res = await axios.get(`http://localhost:5000/api/Rates/ProductRate?productId=${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      console.log("Raw API Response:", res.data);
      
      // The controller returns data in { object: rates, status: boolean } format (lowercase 'object')
      if (res.data && res.data.object) {
        const reviewsData = Array.isArray(res.data.object) ? res.data.object : [];
        console.log("Reviews data:", reviewsData);
        setReviews(reviewsData);
      } else {
        console.log("No reviews data found");
        setReviews([]);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
      setReviews([]);
    }
  }, [id]);

  // Fetch product and reviews on mount or id change
  useEffect(() => {
    fetchProduct();
    fetchReviews();
  }, [fetchProduct, fetchReviews]);

  // Log interaction only once per product ID
  useEffect(() => {
    const logInteraction = async () => {
      // Check if interaction already logged for this product ID
      if (!product || interactionLoggedRef.current.has(id)) return;

      const token = localStorage.getItem("authToken");
      const userId = localStorage.getItem("userId");
      if (!token || !userId) return;

      try {
        await axios.post(
          "http://localhost:5000/api/UserInteraction",
          { productId: parseInt(id), userId: parseInt(userId) },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        // Mark this product ID as logged
        interactionLoggedRef.current.add(id);
      } catch (error) {
        console.error("Error logging interaction:", error);
        // ignore error silently
      }
    };

    logInteraction();
  }, [product, id]);

  const increaseQuantity = () => {
    if (quantity < product.stock) setQuantity(quantity + 1);
  };

  const decreaseQuantity = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const addToCart = async () => {
    setLoading(true);
    const token = localStorage.getItem("authToken");

    if (!token) {
      alert("You must be logged in to add items to the cart.");
      setLoading(false);
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/api/Carts",
        { productId: product.id, quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Product added to cart!");
    } catch (error) {
      console.error("Error adding to cart:", error);
      alert("Failed to add product to cart.");
    }
    setLoading(false);
  };

  const addToWishlist = async () => {
    setWishlistLoading(true);
    const token = localStorage.getItem("authToken");

    if (!token) {
      alert("You must be logged in to add items to the wishlist.");
      setWishlistLoading(false);
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/api/WishLists",
        { productId: product.id, quantity: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Product added to wishlist!");
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      alert("Failed to add product to wishlist.");
    }
    setWishlistLoading(false);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    
    if (!comment.trim()) {
      alert("Please enter a comment for your review.");
      return;
    }

    setReviewSubmitting(true);
    const token = localStorage.getItem("authToken");

    if (!token) {
      alert("You must be logged in to submit a review.");
      setReviewSubmitting(false);
      return;
    }

    const reviewData = {
      rateValue: rateValue,
      comment: comment.trim(),
      productId: parseInt(id)
    };

    try {
      await axios.post(
        `http://localhost:5000/api/Rates`,
        reviewData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert("Review submitted successfully!");
      setComment("");
      setRateValue(5);
      // Refresh reviews to show the new one
      await fetchReviews();
      
    } catch (error) {
      console.error("Error submitting review:", error);
      
      // Handle specific error messages from the backend
      if (error.response?.status === 400) {
        const errorMessage = error.response.data || "Failed to submit review.";
        const errorString = typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage);
        
        // Check for unique constraint violation (duplicate rating)
        if (errorString.includes("UNIQUE KEY constraint") || 
            errorString.includes("duplicate key") || 
            errorString.includes("AK_Rates_UserId_ProductId")) {
          alert("You have already rated this product. Each user can only rate a product once.");
        }
        // Check for order requirement
        else if (errorString.includes("only rate products you have ordered")) {
          alert("You can only rate products that you have previously ordered.");
        }
        // Generic error message
        else {
          alert(errorString || "Failed to submit review.");
        }
      } else {
        alert("Failed to submit review. Please try again.");
      }
    }
    
    setReviewSubmitting(false);
  };

  if (error) return <div className="error">{error}</div>;
  if (!product) return <div className="loading">Loading product details...</div>;

  return (
    <div className="product-container">
      <div className="product-main">
        <div className="product-image">
          <img
            src={product.imagePath ? `http://localhost:5000/${product.imagePath}` : "/default-image.jpg"}
            alt={product.name}
          />
        </div>
        <div className="product-info">
          <h1>{product.name}</h1>
          <p className="price">{product.price} $</p>
          
          <div className="rating">
            {product.rate !== null ? (
              <div className="rating-display">
                <StarDisplay rating={product.rate} size="1.2rem" />
                <span className="rating-text">({product.rate.toFixed(1)})</span>
              </div>
            ) : (
              <span className="no-rating">No rating yet</span>
            )}
          </div>
          
          <p className="category">Category: {product.productCategory?.name ?? "Unknown"}</p>
          <p className="description">{product.description}</p>

          <div className="quantity-controls">
            <button onClick={decreaseQuantity} disabled={quantity === 1}>−</button>
            <span>{quantity}</span>
            <button onClick={increaseQuantity} disabled={quantity >= product.stock}>+</button>
          </div>

          <div className="action-buttons">
            <button onClick={addToCart} disabled={loading}>
              {loading ? "Adding..." : "Add to Cart"}
            </button>
            <button
              className="wishlist-button"
              onClick={addToWishlist}
              disabled={wishlistLoading}
            >
              <FaHeart />
            </button>
          </div>
        </div>
      </div>

      <div className="product-seller">
        <div className="seller-card">
          <h3 className="seller">Seller : {product.user?.fullName ?? "N/A"}</h3>
          
          <p><strong>Bio:</strong> {product.user?.bio ?? "N/A"}</p>
          <p><strong>Location:</strong> {product.user?.location ?? "N/A"}</p>
          <p><strong>Phone:</strong> {product.user?.phoneNumber ?? "N/A"}</p>
        </div>

        <div className="reviews-section">
          <h3>Customer Reviews ({reviews.length})</h3>
          {console.log("Rendering reviews:", reviews)}
          {reviews.length > 0 ? (
            <div className="reviews-list">
              {reviews.map((review) => {
                console.log("Individual review:", review);
                return (
                  <div key={review.id} className="review">
                    <div className="review-header">
                      <div className="review-rating">
                        <StarDisplay rating={review.rateValue} size="1rem" />
                        <span className="review-rating-text">({review.rateValue} stars)</span>
                      </div>
                      <div className="review-date">
                        {review.createdAt && new Date(review.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="review-content">
                      <p className="review-comment">Comment: "{review.comment}"</p>
                      <p className="review-author">
                        
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="no-reviews">No reviews yet. Be the first to review this product!</p>
          )}

          <form onSubmit={submitReview} className="review-form">
            <h4>Leave a Review</h4>
            <p className="review-note">
              <em>Note: You can only review products that you have previously ordered.</em>
            </p>
            
            <div className="rating-input">
              <label>Rating:</label>
              <StarRating 
                rating={rateValue} 
                onRatingChange={setRateValue}
                size="1.5rem"
              />
              <span className="current-rating">({rateValue} stars)</span>
            </div>
            
            <div className="comment-input">
              <label htmlFor="comment-textarea">Comment:</label>
              <textarea
                id="comment-textarea"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this product..."
                required
                rows={4}
                maxLength={500}
              />
              <div className="character-count">
                {comment.length}/500 characters
              </div>
            </div>
            
            <button 
              type="submit" 
              disabled={reviewSubmitting || !comment.trim()}
              className="submit-review-btn"
            >
              {reviewSubmitting ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Product;