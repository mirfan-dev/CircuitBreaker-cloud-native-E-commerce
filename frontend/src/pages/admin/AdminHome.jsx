import React from "react";
import { Link } from "react-router-dom";
import { FiShoppingBag, FiBox, FiFolder, FiUsers, FiArrowRight } from "react-icons/fi";

const AdminHome = () => {
  const dashboardCards = [
    {
      title: "Orders Management",
      description: "Inspect customer orders, track payments, and update order statuses.",
      icon: <FiShoppingBag size={24} />,
      link: "/admins/orders",
      badgeColor: "bg-blue-50 text-blue-600 border-blue-200",
      hoverBorder: "hover:border-blue-400",
    },
    {
      title: "Products Catalog",
      description: "Create new products, upload image banners, and manage stock quantities.",
      icon: <FiBox size={24} />,
      link: "/admins/products",
      badgeColor: "bg-amber-50 text-amber-600 border-amber-200",
      hoverBorder: "hover:border-amber-400",
    },
    {
      title: "Products Catalog",
      description: "Create new products, upload image banners, and manage stock quantities.",
      icon: <FiBox size={24} />,
      link: "/admins/view-product",
      badgeColor: "bg-amber-50 text-amber-600 border-amber-200",
      hoverBorder: "hover:border-amber-400",
    },
    {
      title: "Categories",
      description: "Organize products into hierarchical categories for seamless store navigation.",
      icon: <FiFolder size={24} />,
      link: "/admins/categories",
      badgeColor: "bg-emerald-50 text-emerald-600 border-emerald-200",
      hoverBorder: "hover:border-emerald-400",
    },
    {
      title: "Customer Service",
      description: "View registered users, search profiles, create, update, or remove accounts.",
      icon: <FiUsers size={24} />,
      link: "/admins/customers",
      badgeColor: "bg-purple-50 text-purple-600 border-purple-200",
      hoverBorder: "hover:border-purple-400",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-100 pb-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          Admin Portal
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Welcome to the CircuitBreaker Cloud E-Commerce Management System.
        </p>
      </div>

      {/* Responsive Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        {dashboardCards.map((card, idx) => (
          <Link
            key={idx}
            to={card.link}
            className={`group bg-white p-6 rounded-2xl border border-gray-200 shadow-xs flex flex-col justify-between transition-all duration-200 hover:shadow-md ${card.hoverBorder}`}
          >
            <div>
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center border mb-4 ${card.badgeColor}`}
              >
                {card.icon}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                {card.title}
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-1.5 leading-relaxed">
                {card.description}
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-blue-600">
              <span>Open Management</span>
              <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AdminHome;