import React, { useContext } from "react";
import { Navigate, Outlet, NavLink } from "react-router-dom";
import UserContext from "../../context/user.context";
import CartContext from "../../context/CartContext";
import { FiHome, FiUser, FiShoppingCart, FiShoppingBag } from "react-icons/fi";

const Dashboard = () => {
  const { isLogin, user } = useContext(UserContext);
  const { cart } = useContext(CartContext);

  if (!isLogin) {
    return <Navigate to="/login" replace />;
  }

  const cartCount = cart?.items?.length || 0;

  const userLinkClass = ({ isActive }) =>
    `flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      isActive
        ? "bg-blue-600 text-white shadow-sm"
        : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
    }`;

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* User Side Navigation */}
          <aside className="lg:col-span-3">
            <div className="sticky top-20 bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs space-y-4">
              {/* Profile Card Header */}
              <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
                <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center text-base uppercase shrink-0">
                  {user?.name?.charAt(0) || "U"}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-gray-900 truncate">
                    {user?.name || "Customer"}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {user?.email}
                  </p>
                </div>
              </div>

              {/* Navigation Links */}
              <nav className="flex flex-col gap-1">
                <NavLink to="/users/home" className={userLinkClass}>
                  <span className="flex items-center gap-3">
                    <FiHome size={18} />
                    <span>Store Catalog</span>
                  </span>
                </NavLink>

                <NavLink to="/users/cart" className={userLinkClass}>
                  <span className="flex items-center gap-3">
                    <FiShoppingCart size={18} />
                    <span>My Cart</span>
                  </span>
                  {cartCount > 0 && (
                    <span className="rounded-full bg-blue-100 text-blue-700 px-2 py-0.5 text-xs font-bold">
                      {cartCount}
                    </span>
                  )}
                </NavLink>

                <NavLink to="/users/orders" className={userLinkClass}>
                  <span className="flex items-center gap-3">
                    <FiShoppingBag size={18} />
                    <span>My Orders</span>
                  </span>
                </NavLink>

                <NavLink
                  to={`/users/profile/${user?.id}`}
                  className={userLinkClass}
                >
                  <span className="flex items-center gap-3">
                    <FiUser size={18} />
                    <span>My Profile</span>
                  </span>
                </NavLink>
              </nav>
            </div>
          </aside>

          {/* Main User Content Area */}
          <main className="lg:col-span-9">
            <div className="bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-6 shadow-xs">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
