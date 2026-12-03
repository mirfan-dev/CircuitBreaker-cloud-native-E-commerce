import { NavLink } from "react-router-dom";
import { GrHome, GrCalendar } from "react-icons/gr";
import { FiShoppingBag, FiBox, FiFolder, FiUsers } from "react-icons/fi";

const SideMenu = () => {
  const menuItemClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors duration-200 ${
      isActive
        ? "bg-blue-600 text-white shadow-sm"
        : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
    }`;

  return (
    <aside className="sticky top-20 w-full max-w-xs rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
      <nav className="flex flex-col gap-1.5">
        <NavLink to="/admins/home" className={menuItemClass}>
          <GrHome size={18} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/admins/orders" className={menuItemClass}>
          <FiShoppingBag size={18} />
          <span>Orders</span>
        </NavLink>

        <NavLink to="/admins/products" className={menuItemClass}>
          <FiBox size={18} />
          <span>Add Product</span>
        </NavLink>

        <NavLink to="/admins/view-products" className={menuItemClass}>
          <GrCalendar size={18} />
          <span>View Products</span>
        </NavLink>

        <NavLink to="/admins/categories" className={menuItemClass}>
          <FiFolder size={18} />
          <span>Add Category</span>
        </NavLink>

        <NavLink to="/admins/view-categories" className={menuItemClass}>
          <GrCalendar size={18} />
          <span>View Categories</span>
        </NavLink>

        <NavLink to="/admins/customers" className={menuItemClass}>
          <FiUsers size={18} />
          <span>Customers</span>
        </NavLink>
      </nav>
    </aside>
  );
};

export default SideMenu;
