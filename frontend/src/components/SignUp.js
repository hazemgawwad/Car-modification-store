import React, { useState } from 'react';
import axios from 'axios';
import './SignUp.css';

const SignUp = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    userName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    location: '',
    bio: '',
    isSeller: false // Default to Buyer (false)
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'isSeller' ? value === 'true' : value
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords don't match!");
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/api/Users/register', formData);
      setSuccess(response.data.message);
      window.location.href = "/signin";
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Something went wrong. Please try again.';
      setError(errorMessage);
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-form-container">
        <h2 className="signup-title">Sign Up</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <input type="text" name="fullName" className="form-input" value={formData.fullName} onChange={handleChange} required placeholder='Full Name' />
          </div>
          <div className="form-group">
            <input type="text" name="userName" className="form-input" value={formData.userName} onChange={handleChange} required placeholder='Username' />
          </div>
          <div className="form-group">
            <input type="email" name="email" className="form-input" value={formData.email} onChange={handleChange} required placeholder='Email' />
          </div>
          <div className="form-group">
            <input type="text" name="phoneNumber" className="form-input" value={formData.phoneNumber} onChange={handleChange} required placeholder='Phone Number' />
          </div>
          <div className="form-group">
            <input type="text" name="location" className="form-input" value={formData.location} onChange={handleChange} required placeholder='Location' />
          </div>
          {formData.isSeller && (
            <div className="form-group">
              <textarea name="bio" className="form-input" value={formData.bio} onChange={handleChange} required placeholder='Bio'></textarea>
            </div>
          )}
          <div className="form-group">
            <input type="password" name="password" className="form-input" value={formData.password} onChange={handleChange} required placeholder='Password' />
          </div>
          <div className="form-group">
            <input type="password" name="confirmPassword" className="form-input" value={formData.confirmPassword} onChange={handleChange} required placeholder='Confirm Password' />
          </div>
          <div className="form-group">
            <label className="form-label">Account Type</label>
            <select
              name="isSeller"
              className="form-input form-input-acc"
              value={formData.isSeller}
              onChange={handleChange}
              required
            >
              <option value="false">Buyer</option>
              <option value="true">Seller</option>
            </select>

          </div>
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}
          <button type="submit" className="submit-button">Sign Up</button>
        </form>
      </div>
    </div>
  );
};

export default SignUp;
