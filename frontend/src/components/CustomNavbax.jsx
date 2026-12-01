import React, { useContext, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import UserContext from "../context/user.context";
import {
  FiMenu,
  FiX,
  FiShoppingBag,
  FiBox,
  FiFolder,
  FiUsers,
  FiLogOut,
  FiLogIn,
  FiUserPlus,
} from "react-icons/fi";

const CustomNavbar = () => {
  const { isLogin, isAdmin, user, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? "text-blue-600 font-semibold"
        : "text-gray-600 hover:text-blue-600"
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? "bg-blue-50 text-blue-600 font-semibold"
        : "text-gray-700 hover:bg-gray-50 hover:text-blue-600"
    }`;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              E
            </span>
            <span className="font-extrabold text-xl tracking-tight text-gray-900">
              Cloud<span className="text-blue-600">Store</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {isLogin ? (
              <>
                {isAdmin ? (
                  <>
                    <NavLink to="/admins/home" className={navLinkClass}>
                      Dashboard
                    </NavLink>
                    <NavLink to="/admins/orders" className={navLinkClass}>
                      Orders
                    </NavLink>
                    <NavLink to="/admins/products" className={navLinkClass}>
                      Products
                    </NavLink>
                    <NavLink to="/admins/categories" className={navLinkClass}>
                      Categories
                    </NavLink>
                    <NavLink to="/admins/customers" className={navLinkClass}>
                      Customers
                    </NavLink>
                  </>
                ) : (
                  <>
                    <NavLink to="/users/home" className={navLinkClass}>
                      Home
                    </NavLink>
                    <NavLink to={`/users/profile/${user?.id}`} className={navLinkClass}>
                      My Profile
                    </NavLink>
                  </>
                )}

                {/* User Info & Logout Button */}
                <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                  <div className="text-right">
                    <p className="text-xs font-semibold text-gray-900 max-w-[130px] truncate">
                      {user?.name || user?.email}
                    </p>
                    <span className="text-[10px] uppercase font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                      {isAdmin ? "Admin" : "Customer"}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Logout"
                  >
                    <FiLogOut size={18} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-all"
                >
                  Create Account
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top duration-150 shadow-lg">
          {isLogin ? (
            <>
              <div className="p-3 mb-2 bg-gray-50 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-gray-900 truncate">
                    {user?.name || user?.email}
                  </p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
                <span className="text-[10px] font-bold uppercase text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                  {isAdmin ? "Admin" : "Customer"}
                </span>
              </div>

              {isAdmin ? (
                <>
                  <NavLink
                    to="/admins/home"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileNavLinkClass}
                  >
                    Dashboard
                  </NavLink>
                  <NavLink
                    to="/admins/orders"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileNavLinkClass}
                  >
                    <FiShoppingBag size={18} /> Orders
                  </NavLink>
                  <NavLink
                    to="/admins/products"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileNavLinkClass}
                  >
                    <FiBox size={18} /> Products
                  </NavLink>
                  <NavLink
                    to="/admins/categories"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileNavLinkClass}
                  >
                    <FiFolder size={18} /> Categories
                  </NavLink>
                  <NavLink
                    to="/admins/customers"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileNavLinkClass}
                  >
                    <FiUsers size={18} /> Customers
                  </NavLink>
                </>
              ) : (
                <>
                  <NavLink
                    to="/users/home"
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileNavLinkClass}
                  >
                    Home
                  </NavLink>
                  <NavLink
                    to={`/users/profile/${user?.id}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={mobileNavLinkClass}
                  >
                    My Profile
                  </NavLink>
                </>
              )}

              <button
                onClick={handleLogout}
                className="w-full mt-3 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 transition-colors"
              >
                <FiLogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg"
              >
                <FiLogIn size={16} /> Sign in
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg shadow-sm"
              >
                <FiUserPlus size={16} /> Create Account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default CustomNavbar;