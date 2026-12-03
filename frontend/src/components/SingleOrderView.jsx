import React from "react";
import { formatDates, getProductImageUrl } from "../services/helper.service";

const statusBadgeClasses = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  SHIPPED: "bg-purple-100 text-purple-800 border-purple-200",
  DELIVERED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-rose-100 text-rose-800 border-rose-200",
  RETURNED: "bg-gray-100 text-gray-800 border-gray-200",
};

const SingleOrderView = ({
  order,
  openViewOrderModal,
  openEditOrderModal,
}) => {
  const customer = order.customerResponseDto;
  const items = order.items || [];

  return (
    <div className="w-full bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5 shadow-xs hover:shadow-md transition-all">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left Section: Order & Customer Summary */}
        <div className="space-y-2 flex-1 min-w-0">
          {/* Header Row: Order ID & Status Badge */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-bold text-gray-900 bg-gray-100 px-2.5 py-1 rounded-lg">
              #{order.orderId}
            </span>
            <span
              className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                statusBadgeClasses[order.status] ||
                "bg-gray-100 text-gray-800 border-gray-200"
              }`}
            >
              {order.status}
            </span>
            {order.paymentStatus && (
              <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                {order.paymentStatus}
              </span>
            )}
          </div>

          {/* Customer Info */}
          <div className="text-xs sm:text-sm text-gray-600 space-y-0.5">
            <p className="font-semibold text-gray-900">
              Customer: {order.billingName || customer?.name || "N/A"}
              {customer?.email && (
                <span className="text-xs text-gray-500 font-normal ml-1">
                  ({customer.email})
                </span>
              )}
            </p>
            {(order.billingPhone || customer?.phone) && (
              <p className="text-xs text-gray-500">
                Phone:{" "}
                <span className="text-gray-700">
                  {order.billingPhone || customer?.phone}
                </span>
              </p>
            )}
            <p className="text-xs text-gray-400">
              Date: {formatDates(order.orderDate)}
            </p>
          </div>

          {/* Items Thumbnail Preview */}
          {items.length > 0 && (
            <div className="flex items-center gap-2 pt-1 overflow-x-auto">
              <span className="text-[11px] font-medium text-gray-400 shrink-0">
                {items.length} item{items.length > 1 ? "s" : ""}:
              </span>
              <div className="flex items-center gap-1.5">
                {items.slice(0, 4).map((item, idx) => (
                  <div
                    key={item.orderItemId || idx}
                    className="relative w-8 h-8 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 shrink-0"
                    title={`Product: ${item.productId} (Qty: ${item.quantity})`}
                  >
                    <img
                      src={getProductImageUrl(item.productId)}
                      alt="item"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src =
                          "https://placehold.co/60x60?text=Item";
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
                {items.length > 4 && (
                  <span className="text-[10px] text-gray-400 font-semibold px-1.5 py-0.5 bg-gray-100 rounded-md">
                    +{items.length - 4}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Section: Total Amount & Action Buttons */}
        <div className="flex items-center justify-between md:flex-col md:items-end gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-gray-100 shrink-0">
          {/* Price */}
          <div className="text-left md:text-right">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              Total Amount
            </span>
            <span className="text-lg sm:text-xl font-extrabold text-gray-900">
              ₹ {order.totalAmount?.toFixed(2) || "0.00"}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {openViewOrderModal && (
              <button
                type="button"
                onClick={(e) => openViewOrderModal(e, order)}
                className="px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 active:scale-95 rounded-xl transition-all shadow-2xs"
              >
                View Details
              </button>
            )}
            {openEditOrderModal && (
              <button
                type="button"
                onClick={(e) => openEditOrderModal(e, order)}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-xl transition-all shadow-2xs"
              >
                Update Status
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleOrderView;
