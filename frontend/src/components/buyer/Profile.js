import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import axios from "axios";
import "./Profile.css";

const Profile = () => {
  const [userData, setUserData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    location: "",
    bio: "",
  });

  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [userRole, setUserRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [profileMessage, setProfileMessage] = useState({ type: "", text: "" });
  const [passwordMessage, setPasswordMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    const role = localStorage.getItem("userRole");

    if (role) setUserRole(role.toLowerCase());

    if (!token) {
      setProfileMessage({ type: "error", text: "Authentication token is missing." });
      setLoading(false);
      return;
    }

    const fetchUserData = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/Users/UserLogin", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const user = response.data?.object;

        if (response.data.status && user) {
          setUserData({
            fullName: user.fullName || "",
            email: user.email || "",
            phoneNumber: user.phoneNumber || "",
            location: user.location || "",
            bio: user.bio || "",
          });
        } else {
          setProfileMessage({ type: "error", text: "Invalid user response structure." });
        }
      } catch (error) {
        setProfileMessage({
          type: "error",
          text: error.response?.data?.message || "Error fetching user data.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleProfileChange = (e) => {
    setUserData({ ...userData, [e.target.name]: e.target.value });
    setProfileMessage({ type: "", text: "" });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    setPasswordMessage({ type: "", text: "" });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("authToken");

    if (!token) {
      setProfileMessage({ type: "error", text: "Unauthorized: No token found." });
      return;
    }

    const payload = {
      fullName: userData.fullName,
      email: userData.email,
      phoneNumber: userData.phoneNumber,
      location: userData.location,
      bio: userRole === "seller" ? userData.bio || "" : undefined,
    };

    try {
      const response = await axios.put("http://localhost:5000/api/Users", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      setProfileMessage({ type: "success", text: "Profile updated successfully." });
    } catch (error) {
      setProfileMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to update profile.",
      });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("authToken");

    if (!token) {
      setPasswordMessage({ type: "error", text: "Unauthorized: No token found." });
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      setPasswordMessage({ type: "error", text: "New passwords do not match." });
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:5000/api/Users/change-password",
        {
          oldPassword: passwordData.oldPassword,
          newPassword: passwordData.newPassword,
          confirmNewPassword: passwordData.confirmNewPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setPasswordMessage({ type: "success", text: "Password changed successfully!" });
      setPasswordData({ oldPassword: "", newPassword: "", confirmNewPassword: "" });
      setShowPasswordForm(false);
    } catch (error) {
      setPasswordMessage({
        type: "error",
        text: error.response?.data?.message || "Error changing password.",
      });
    }
  };

  // Determine which tabs to show based on role
  // Admin: no Orders or Returns tabs
  // Seller: no Orders tab
  // Other roles: show all tabs
  const showOrdersTab = userRole !== "seller" && userRole !== "admin";
  const showReturnsTab = userRole !== "admin";

  return (
    <div className="profile-container">
      <aside className="sidebar">
        <h1 className="account-title">Account</h1>
        <ul>
          {showOrdersTab && (
            <li>
              <NavLink
                to={userRole === "seller" ? "/seller/orders" : "/orders"}
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                Orders
              </NavLink>
            </li>
          )}
          {showReturnsTab && (
            <li>
              <NavLink to="/returns" className={({ isActive }) => (isActive ? "active" : "")}>
                Returns
              </NavLink>
            </li>
          )}
          <li>
            <NavLink to="/profile" className={({ isActive }) => (isActive ? "active" : "")}>
              Account Settings
            </NavLink>
          </li>
        </ul>
      </aside>

      <main className="profile-content">
        <h2>Account Settings</h2>

        {loading ? (
          <div className="loading-spinner">Loading...</div>
        ) : (
          <div className="account-forms">
            <form onSubmit={handleProfileSubmit} className="profile-form">
              <h3>Profile Information</h3>

              {["fullName", "email", "phoneNumber", "location"].map((field) => (
                <div className="form-group" key={field}>
                  <label>{field.replace(/([A-Z])/g, " $1")}:</label>
                  <input
                    type={field === "email" ? "email" : "text"}
                    name={field}
                    value={userData[field]}
                    onChange={handleProfileChange}
                    required
                  />
                </div>
              ))}

              {userRole === "seller" && (
                <div className="form-group">
                  <label>Bio:</label>
                  <textarea name="bio" rows="4" value={userData.bio} onChange={handleProfileChange} />
                </div>
              )}

              {profileMessage.text && (
                <div className={`${profileMessage.type}-message`}>{profileMessage.text}</div>
              )}

              <button type="submit" className="btn btn-primary">
                Update Profile
              </button>
            </form>

            <div className="password-section">
              <h3>Password Settings</h3>
              {!showPasswordForm ? (
                <button className="btn btn-secondary" onClick={() => setShowPasswordForm(true)}>
                  Change Password
                </button>
              ) : (
                <form onSubmit={handlePasswordSubmit} className="password-form">
                  {["oldPassword", "newPassword", "confirmNewPassword"].map((field) => (
                    <div className="form-group" key={field}>
                      <label>{field.replace(/([A-Z])/g, " $1")}:</label>
                      <input
                        type="password"
                        name={field}
                        value={passwordData[field]}
                        onChange={handlePasswordChange}
                        required
                      />
                    </div>
                  ))}

                  {passwordMessage.text && (
                    <div className={`${passwordMessage.type}-message`}>{passwordMessage.text}</div>
                  )}

                  <div className="form-actions">
                    <button
                      type="button"
                      className="change-password-button"
                      onClick={() => {
                        setShowPasswordForm(false);
                        setPasswordData({ oldPassword: "", newPassword: "", confirmNewPassword: "" });
                        setPasswordMessage({ type: "", text: "" });
                      }}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      Save Password
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Profile;
