import React, { useContext } from "react";
import { Link } from "react-router-dom";
import UserContext from "../../context/user.context";

const UserProfileView = ({ user, handleShowModal }) => {
  const { userData, isLogin } = useContext(UserContext);

  const currentUserId = userData?.user?.userId || userData?.user?.id;
  const profileUserId = user?.userId || user?.id;

  return (
    <>
      {user && (
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
          {/* User Avatar Placeholder with Initials */}
          <div className="flex items-center justify-center">
            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-3xl font-extrabold uppercase text-white shadow-md ring-4 ring-blue-50">
              {user.name ? user.name.charAt(0) : "U"}
            </div>
          </div>

          {/* User Name */}
          <div className="mt-4 text-center">
            <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
            <span className="inline-block mt-1 text-[11px] font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
              {user.roles || "Customer"}
            </span>
          </div>

          {/* User Details Grid */}
          <div className="mt-6 space-y-3 rounded-xl bg-gray-50/70 p-4 border border-gray-100">
            <div className="grid grid-cols-[90px_minmax(0,1fr)] items-start gap-2 text-xs sm:text-sm">
              <span className="font-semibold text-gray-500">Email</span>
              <span className="min-w-0 break-all text-gray-800 font-medium">
                {user.email || "-"}
              </span>
            </div>

            <div className="grid grid-cols-[90px_minmax(0,1fr)] items-start gap-2 text-xs sm:text-sm">
              <span className="font-semibold text-gray-500">Phone</span>
              <span className="min-w-0 text-gray-800 font-medium">
                {user.phone || "-"}
              </span>
            </div>

            <div className="grid grid-cols-[90px_minmax(0,1fr)] items-start gap-2 text-xs sm:text-sm">
              <span className="font-semibold text-gray-500">User ID</span>
              <span className="min-w-0 font-mono text-xs break-all text-gray-600">
                {profileUserId || "-"}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          {isLogin && currentUserId === profileUserId && (
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleShowModal}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-95"
              >
                Update
              </button>

              <Link
                to="/users/orders"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-all hover:bg-amber-600 active:scale-95"
              >
                Orders
              </Link>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default UserProfileView;
