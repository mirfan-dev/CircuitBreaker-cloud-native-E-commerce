import React from "react";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { ToastContainer, Flip } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import UserProvider from "./context/user.provider";
import CustomNavbar from "./components/CustomNavBax";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import Dashboard from "./pages/users/Dashboard";
import Home from "./pages/users/Home";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminHome from "./pages/admin/AdminHome";
import Profile from "./pages/users/Profile";
import AddProduct from "./pages/admin/AddProduct";
import AddCategory from "./pages/admin/AddCategory";
import ViewCategory from "./pages/admin/ViewCategory";
import ViewProduct from "./pages/admin/ViewProduct";
import ViewUserProfile from "./pages/admin/ViewUserProfile";

function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        {/* Toast Notification Container */}
        <ToastContainer
          position="bottom-center"
          theme="dark"
          draggable
          transition={Flip}
          autoClose={3000}
        />

        {/* Global Responsive Navigation Bar */}
        <CustomNavbar />

        {/* Application Routes */}
        <Routes>
          {/* Default Route */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Authentication Routes */}
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />

          {/* Customer / User Routes */}
          <Route path="/users" element={<Dashboard />}>
            <Route index element={<Navigate to="home" replace />} />
            <Route path="home" element={<Home />} />
            <Route path="profile/:userId" element={<Profile />} />
          </Route>

          {/* Admin Protected Routes */}
          <Route path="/admins" element={<AdminDashboard />}>
            <Route index element={<Navigate to="home" replace />} />
            <Route path="home" element={<AdminHome />} />
            <Route path="products" element={<AddProduct />} />
            <Route path="categories" element={<AddCategory />} />
            <Route path="view-categories" element={<ViewCategory />} />
            <Route path="view-products" element={<ViewProduct />} />
            <Route path="customers" element={<ViewUserProfile />} />
          </Route>

          {/* Catch-all 404 Route */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </UserProvider>
  );
}

export default App;
