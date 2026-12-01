import React, { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import UserContext from "../../context/user.context";
import SideMenu from "../../components/admin/SideMenu";

const AdminDashboard = () => {
  const { isLogin, isAdmin } = useContext(UserContext);

  if (!isLogin || !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Side Menu */}
          <aside className="lg:col-span-3">
            <SideMenu />
          </aside>

          {/* Main Workspace */}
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

export default AdminDashboard;