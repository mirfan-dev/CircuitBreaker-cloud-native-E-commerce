import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import UserContext from "../context/user.context";
import SingleOrderView from "../components/SingleOrderView";
import {
  getOrdersByCustomerId,
  getOrderById,
} from "../services/order.service";
import { formatDates, getProductImageUrl } from "../services/helper.service";

const statusBadgeClasses = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  SHIPPED: "bg-purple-100 text-purple-800 border-purple-200",
  DELIVERED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-rose-100 text-rose-800 border-rose-200",
  RETURNED: "bg-gray-100 text-gray-800 border-gray-200",
};

const Order = () => {
  const { userData, isLogin } = useContext(UserContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [show, setShow] = useState(false);

  const customerId =
    userData?.user?.id ||
    userData?.user?.userId ||
    userData?.customerId;

  const handleClose = () => {
    setShow(false);
    setSelectedOrder(null);
  };

  const openViewOrderModal = async (event, order) => {
    setSelectedOrder({ ...order });
    setShow(true);
    setDetailLoading(true);

    try {
      const freshOrder = await getOrderById(order.orderId);
      setSelectedOrder(freshOrder);
    } catch (error) {
      console.error("Failed to fetch order details:", error);
      toast.error("Could not refresh order details");
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    if (isLogin && customerId) {
      loadOrdersOfUser();
    }
  }, [isLogin, customerId]);

  const loadOrdersOfUser = async () => {
    setLoading(true);
    try {
      const data = await getOrdersByCustomerId(customerId);
      setOrders(Array.isArray(data) ? data : data?.content || []);
    } catch (error) {
      console.error("Error loading user orders:", error);
      toast.error("Failed to load your orders");
    } finally {
      setLoading(false);
    }
  };

  const viewOrderModal = () => {
    if (!show || !selectedOrder) return null;

    const customer = selectedOrder.customerResponseDto;
    const items = selectedOrder.items || [];

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs">
        <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-xl flex flex-col overflow-hidden">
          {/* Modal Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/70">
            <div className="min-w-0 pr-3">
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                Order Details
              </h3>
              <p className="text-xs text-gray-500 font-mono truncate">
                ID: {selectedOrder.orderId}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close modal"
              className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-200 transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-sm">
            {detailLoading && (
              <div className="flex items-center gap-2 text-xs text-blue-600 font-medium">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                <span>Refreshing latest order details...</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
              <div>
                <span className="text-[11px] font-semibold uppercase text-gray-400 block">
                  Customer Name
                </span>
                <span className="font-bold text-gray-900">
                  {selectedOrder.billingName || customer?.name || "N/A"}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-semibold uppercase text-gray-400 block">
                  Email
                </span>
                <span className="font-medium text-gray-700 break-all">
                  {customer?.email || "N/A"}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-semibold uppercase text-gray-400 block">
                  Phone
                </span>
                <span className="font-medium text-gray-700">
                  {selectedOrder.billingPhone || customer?.phone || "N/A"}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-semibold uppercase text-gray-400 block">
                  Order Date
                </span>
                <span className="font-medium text-gray-700">
                  {formatDates(selectedOrder.orderDate)}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-semibold uppercase text-gray-400 block">
                  Order Status
                </span>
                <span
                  className={`inline-block mt-1 px-2.5 py-0.5 text-xs font-bold rounded-full border ${
                    statusBadgeClasses[selectedOrder.status] ||
                    "bg-gray-100 text-gray-800 border-gray-200"
                  }`}
                >
                  {selectedOrder.status}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-semibold uppercase text-gray-400 block">
                  Total Amount
                </span>
                <span className="text-base font-extrabold text-gray-900">
                  ₹ {selectedOrder.totalAmount?.toFixed(2) || "0.00"}
                </span>
              </div>
            </div>

            {/* Order Items */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-bold text-gray-900">Order Items</h4>
                <span className="text-xs text-gray-500">
                  {items.length} item(s)
                </span>
              </div>

              {items.length > 0 ? (
                <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden bg-white">
                  {items.map((item, idx) => {
                    const qty = item.quantity || 0;
                    const lineTotal =
                      item.totalPrice ?? (item.price || 0) * qty;
                    const unitPrice =
                      item.price ?? (qty > 0 ? lineTotal / qty : 0);

                    return (
                      <div
                        key={item.orderItemId || idx}
                        className="p-3.5 flex items-center justify-between gap-3 hover:bg-gray-50/50"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={getProductImageUrl(item.productId)}
                            alt={item.productId}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src =
                                "https://placehold.co/80x80?text=Item";
                            }}
                            className="w-12 h-12 rounded-lg object-cover bg-gray-100 border border-gray-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 truncate">
                              Product ID: {item.productId}
                            </p>
                            <span className="inline-block mt-1 px-2 py-0.5 text-[11px] font-semibold bg-gray-100 text-gray-700 rounded-md">
                              Quantity: {qty}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="font-bold text-gray-900">
                            ₹ {Number(lineTotal).toFixed(2)}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            ₹ {Number(unitPrice).toFixed(2)} each
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">
                  No items found for this order.
                </p>
              )}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/70 flex justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-100 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-4 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              Your Previous Orders
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Track your order status and inspect ordered items.
            </p>
          </div>

          {isLogin && (
            <span className="self-start sm:self-auto px-3 py-1 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-100">
              {orders.length} Order{orders.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        {!isLogin ? (
          <div className="py-12 px-4 text-center bg-blue-50/50 rounded-2xl border border-blue-100 space-y-3">
            <h3 className="text-base sm:text-lg font-bold text-gray-900">
              You are not logged in
            </h3>
            <p className="text-xs sm:text-sm text-gray-500">
              Please login first to view your previous orders.
            </p>
            <Link
              to="/login"
              className="inline-block px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-all"
            >
              Login
            </Link>
          </div>
        ) : loading ? (
          <div className="flex flex-col items-center justify-center py-14 space-y-2">
            <div className="h-9 w-9 animate-spin rounded-full border-3 border-blue-600 border-t-transparent" />
            <p className="text-xs font-medium text-gray-400">
              Loading your orders...
            </p>
          </div>
        ) : orders.length > 0 ? (
          <div className="space-y-4">
            {orders.map((o) => (
              <SingleOrderView
                key={o.orderId}
                order={o}
                openViewOrderModal={openViewOrderModal}
              />
            ))}
          </div>
        ) : (
          <div className="py-14 px-4 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-gray-800">
              No orders found
            </h3>
            <p className="text-xs sm:text-sm text-gray-500">
              You haven't placed any orders yet.
            </p>
          </div>
        )}
      </div>

      {viewOrderModal()}
    </div>
  );
};

export default Order;
