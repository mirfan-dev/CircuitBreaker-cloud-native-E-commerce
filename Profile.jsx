import React, { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getCustomerById,
  updateCustomer,
} from "./frontend/src/services/customer.service";
import { getOrdersByCustomerId } from "./frontend/src/services/order.service";
import { formatDate } from "./frontend/src/services/helper.service";
import UserContext from "./frontend/src/context/user.context";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiShoppingBag,
  FiCheck,
  FiEdit2,
} from "react-icons/fi";
import { toast } from "react-toastify";

const Profile = () => {
  const { userId } = useParams();
  const { updateUserProfile } = useContext(UserContext);

  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const custData = await getCustomerById(userId);
      setCustomer(custData);
      setFormData({
        name: custData?.name || "",
        email: custData?.email || "",
        phone: custData?.phone || "",
      });

      // Fetch customer orders from order-service
      try {
        const orderList = await getOrdersByCustomerId(userId);
        setOrders(
          Array.isArray(orderList) ? orderList : orderList?.content || [],
        );
      } catch (orderErr) {
        console.warn("Could not fetch orders for customer", orderErr);
      }
    } catch (err) {
      toast.error("Failed to load customer profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      loadData();
    }
  }, [userId]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const updated = await updateCustomer(userId, formData);
      setCustomer(updated);
      updateUserProfile(updated);
      setIsEditing(false);
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Profile Header Card */}
      <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white font-extrabold flex items-center justify-center text-2xl shadow-sm shrink-0">
            {customer?.name?.charAt(0) || "U"}
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              {customer?.name}
            </h1>
            <p className="text-xs sm:text-sm text-gray-500">
              {customer?.email}
            </p>
            <span className="inline-block mt-1 text-[10px] font-mono font-bold uppercase bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
              {customer?.roles || "Customer"}
            </span>
          </div>
        </div>

        <button
          onClick={() => setIsEditing(!isEditing)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-blue-700 bg-white border border-blue-200 rounded-xl hover:bg-blue-50 shadow-xs self-start sm:self-center"
        >
          <FiEdit2 size={14} />
          {isEditing ? "Cancel" : "Edit Profile"}
        </button>
      </div>

      {/* Edit Form */}
      {isEditing && (
        <form
          onSubmit={handleUpdate}
          className="p-6 bg-white border border-gray-200 rounded-2xl shadow-xs space-y-4"
        >
          <h2 className="text-base font-bold text-gray-900">
            Update Profile Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
                className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "Saving..." : "Save Changes"}
          </button>
        </form>
      )}

      {/* Account Info Details */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
          <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
            <FiMail />
            <span>Email</span>
          </div>
          <p className="text-sm font-semibold text-gray-800 break-all">
            {customer?.email || "N/A"}
          </p>
        </div>

        <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
          <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
            <FiPhone />
            <span>Phone</span>
          </div>
          <p className="text-sm font-semibold text-gray-800">
            {customer?.phone || "Not set"}
          </p>
        </div>

        <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
          <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
            <FiUser />
            <span>Customer ID</span>
          </div>
          <p className="text-xs font-mono font-medium text-gray-600 truncate">
            {customer?.id}
          </p>
        </div>
      </div>

      {/* Customer Orders Section */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between border-b pb-2">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <FiShoppingBag className="text-blue-600" />
            My Order History
          </h2>
          <span className="text-xs text-gray-500 font-medium">
            {orders.length} orders
          </span>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <FiShoppingBag className="mx-auto h-10 w-10 text-gray-400" />
            <p className="text-xs text-gray-500 mt-2">
              You haven't placed any orders yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {orders.map((ord) => (
              <div
                key={ord.orderId}
                className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-gray-800">
                      #{ord.orderId}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase bg-blue-50 text-blue-700">
                      {ord.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Placed on: {formatDate(ord.orderDate)}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-2 sm:pt-0">
                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 block">
                      Total
                    </span>
                    <span className="text-sm font-bold text-gray-900">
                      ₹{ord.totalAmount?.toFixed(2) || "0.00"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
