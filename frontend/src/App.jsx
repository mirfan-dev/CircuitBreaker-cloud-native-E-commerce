import React from "react";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { ToastContainer, Flip } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import UserProvider from "./context/user.provider";
import CartProvider from "./context/CartProvider";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import Order from "./pages/Order";
import Store from "./pages/users/Store";
import ProductDetail from "./pages/users/ProductDetail";
import Cart from "./pages/users/Cart";
import Dashboard from "./pages/users/Dashboard";
import Home from "./pages/users/Home";
import Profile from "./pages/users/Profile";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminHome from "./pages/admin/AdminHome";
import AdminOrders from "./pages/admin/AdminOrders";
import AddProduct from "./pages/admin/AddProduct";
import AddCategory from "./pages/admin/AddCategory";
import ViewCategory from "./pages/admin/ViewCategory";
import ViewProduct from "./pages/admin/ViewProduct";
import ViewUserProfile from "./pages/admin/ViewUserProfile";
import CustomNavbar from "./components/CustomNavBax";

function App() {
  return (
    <UserProvider>
      <CartProvider>
        <BrowserRouter>
          <ToastContainer
            position="bottom-center"
            theme="dark"
            draggable
            transition={Flip}
            autoClose={3000}
          />

          <CustomNavbar />

          <Routes>
            {/* Default Storefront */}
            <Route path="/" element={<Navigate to="/store" replace />} />
            <Route path="/store" element={<Store />} />
            <Route path="/store/:categoryId/:categoryTitle" element={<Store />} />
            <Route path="/store/product/:productId" element={<ProductDetail />} />

            {/* Authentication Routes */}
            <Route path="/signup" element={<SignUp />} />
            <Route path="/login" element={<Login />} />

            {/* Direct Shortcuts */}
            <Route path="/cart" element={<Cart />} />
            <Route path="/orders" element={<Order />} />

            {/* Customer / User Dashboard Routes */}
            <Route path="/users" element={<Dashboard />}>
              <Route index element={<Navigate to="home" replace />} />
              <Route path="home" element={<Home />} />
              <Route path="cart" element={<Cart />} />
              <Route path="orders" element={<Order />} />
              <Route path="profile/:userId" element={<Profile />} />
            </Route>

            {/* Admin Protected Routes */}
            <Route path="/admins" element={<AdminDashboard />}>
              <Route index element={<Navigate to="home" replace />} />
              <Route path="home" element={<AdminHome />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="products" element={<AddProduct />} />
              <Route path="categories" element={<AddCategory />} />
              <Route path="view-categories" element={<ViewCategory />} />
              <Route path="view-products" element={<ViewProduct />} />
              <Route path="customers" element={<ViewUserProfile />} />
            </Route>

            {/* Catch-all 404 Route */}
            <Route path="*" element={<Navigate to="/store" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </UserProvider>
  );
}

export default App;
