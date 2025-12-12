import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './SignIn.css';

const SignIn = () => {
  const [formData, setFormData] = useState({ userName: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();

  // Handle input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    try {
      const response = await axios.post('http://localhost:5000/api/Users/login', formData);
      console.log("Login Response:", response.data);
  
      if (response.data.status && response.data.object) {
        const { user, token, role } = response.data.object;
  
        if (!token) {
          throw new Error("No token received");
        }
  
        // Save user data
        localStorage.setItem('authToken', token);
        localStorage.setItem('userId', user.id); 
        localStorage.setItem('userFullName', user.fullName);
        localStorage.setItem('userUserName', user.userName);
        localStorage.setItem('userEmail', user.email);
        localStorage.setItem('userPhoneNumber', user.phoneNumber);
        localStorage.setItem('userLocation', user.location);
        localStorage.setItem('userRole', role[0]);
  
        setSuccess('Login successful!');
  
        // Convert role to lowercase for comparison
        const userRole = role[0].toLowerCase();
  
        // Redirect based on role
        if (userRole === "admin") {
          navigate('/admin');
        } else if (userRole === "customer") {
          navigate('/');
        } else {
          navigate('/seller');
        }
  
        // Reload to update the Header component
        window.location.reload();
      } else {
        throw new Error("Invalid response from server");
      }
  
    } catch (err) {
      console.error("Login error:", err);
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    }
  };
  
  
  return (
    <div className="signin-container">
      <div className="signin-form-container">
        <h2 className="signin-title">Login</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <input
              type="text"
              name="userName"
              className="form-input"
              value={formData.userName}
              onChange={handleChange}
              required
              placeholder="Username"
            />
          </div>
          <div className="form-group">
            <input
              type="password"
              name="password"
              className="form-input"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Password"
            />
          </div>
          <button type="submit" className="submit-button">Sign In</button>
        </form>
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}
        <p className="signup-redirect">
          Don't have an account? <Link to="/signup" className="signup-link">Sign Up</Link>
        </p>
      </div>
    </div>
  );
};

export default SignIn;