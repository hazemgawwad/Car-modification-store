import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import SignIn from "./components/SignIn";
import SignUp from "./components/SignUp";
import Product from "./components/Product";
import Admin from "./components/Admin"; // ✅ New Admin component

// Buyer Components
import Home from "./components/buyer/Home";
import Profile from "./components/buyer/Profile";
import Orders from "./components/buyer/Orders";
import Order from "./components/buyer/Order";
import Returns from "./components/buyer/Returns";
import Cart from "./components/buyer/Cart";
import Wishlist from "./components/buyer/Wishlist";
import Products from "./components/buyer/Products";

// Seller Components
import SellerHome from "./components/seller/SellerHome";
import SellerOrders from "./components/seller/SellerOrders";
import SellerOrder from "./components/seller/SellerOrder";
import AddProduct from "./components/seller/AddProduct";
import ManageProduct from "./components/seller/ManageProduct";
import UpdateProduct from "./components/seller/UpdateProduct";
import SalesAnalytics from "./components/seller/SalesAnalytics";


import "./App.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

function App() {
  return (
    <Router>
      <div className="App">
        <Header />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />

          {/* Buyer Routes */}
          <Route path="/profile" element={<Profile />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/order/:orderId" element={<Order />} />
          <Route path="/returns" element={<Returns />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/products" element={<Products />} />

          {/* Seller Routes */}
          <Route path="/seller" element={<SellerHome />} />
          <Route path="/seller/orders" element={<SellerOrders />} />
          <Route path="/seller/order/:orderId" element={<SellerOrder />} />
          <Route path="/seller/add-product" element={<AddProduct />} />
          <Route path="/seller/manage-products" element={<ManageProduct />} />
          <Route path="/seller/update-product/:id" element={<UpdateProduct />} />
          <Route path="/seller/analytics" element={<SalesAnalytics />} />

          {/* Admin Route */}
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
