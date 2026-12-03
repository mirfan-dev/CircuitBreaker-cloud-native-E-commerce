import React, { useEffect, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { toast } from "react-toastify";
import {
  ADMIN_ORDER_PAGE_SIZE,
  formatDates,
  getProductImageUrl,
} from "../../services/helper.service";
import SingleOrderView from "../../components/SingleOrderView";
import { getAllOrders, updateOrderStatus } from "../../services/order.service";

const ORDER_STATUS_LIST = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
];

const statusBadgeColor = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  SHIPPED: "bg-purple-100 text-purple-800 border-purple-200",
  DELIVERED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-rose-100 text-rose-800 border-rose-200",
  RETURNED: "bg-gray-100 text-gray-800 border-gray-200",
};

const AdminOrders = () => {
  const [ordersData, setOrdersData] = useState(undefined);
  const [selectedOrder, setSelectedOrder] = useState(undefined);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [currentPage, setCurrentPage] = useState(0);

  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);

  const [updateShow, setUpdateShow] = useState(false);
  const handleUpdateClose = () => setUpdateShow(false);

  const [updateLoading, setUpdateLoading] = useState(false);

  const openViewOrderModal = (event, order) => {
    setSelectedOrder({ ...order });
    setShow(true);
  };

  const openEditOrderModal = (event, order) => {
    setSelectedOrder({ ...order });
    setSelectedStatus(order.status || "PENDING");
    setUpdateShow(true);
  };

  useEffect(() => {
    getOrdersLocally(0);
  }, []);

  useEffect(() => {
    if (currentPage > 0) {
      getOrdersLocally(currentPage);
    }
  }, [currentPage]);

  const getOrdersLocally = async (page = 0) => {
    try {
      const data = await getAllOrders(
        page,
        ADMIN_ORDER_PAGE_SIZE || 10,
        "orderDate",
        "desc"
      );
      if (page === 0) {
        setOrdersData(data);
      } else {
        setOrdersData((prev) => ({
          ...data,
          content: [...(prev?.content || []), ...(data.content || [])],
        }));
      }
    } catch (e) {
      console.error("Error fetching orders:", e);
      toast.error("Error loading orders from server");
    }
  };

  const loadNextPage = () => {
    setCurrentPage((prev) => prev + 1);
  };

  const handleOrderUpdate = async (event) => {
    event.preventDefault();
    if (!selectedOrder?.orderId || !selectedStatus) return;

    setUpdateLoading(true);
    try {
      await updateOrderStatus(selectedOrder.orderId, selectedStatus);
      toast.success(`Order status updated to ${selectedStatus}`);

      const updatedList = ordersData.content.map((item) => {
        if (item.orderId === selectedOrder.orderId) {
          return { ...item, status: selectedStatus };
        }
        return item;
      });

      setOrdersData({
        ...ordersData,
        content: updatedList,
      });

      handleUpdateClose();
    } catch (error) {
      console.error("Error updating order status:", error);
      toast.error("Failed to update order status");
    } finally {
      setUpdateLoading(false);
    }
  };

  const viewOrderModal = () => {
    if (!show || !selectedOrder) return null;

    const customer = selectedOrder.customerResponseDto;
    const items = selectedOrder.items || [];

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs">
        <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-xl flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/70">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                Order Details
              </h3>
              <p className="text-xs text-gray-500 font-mono">
                ID: {selectedOrder.orderId}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-200 transition-colors"
            >
              ✕
            </button>
          </div>

          <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
              <div>
                <span className="text-gray-400 block text-[11px] uppercase font-semibold">
                  Customer Name
                </span>
                <span className="font-bold text-gray-900">
                  {selectedOrder.billingName || customer?.name || "N/A"}
                </span>
              </div>

              <div>
                <span className="text-gray-400 block text-[11px] uppercase font-semibold">
                  Email
                </span>
                <span className="text-gray-700 font-medium break-all">
                  {customer?.email || "N/A"}
                </span>
              </div>

              <div>
                <span className="text-gray-400 block text-[11px] uppercase font-semibold">
                  Phone
                </span>
                <span className="text-gray-700 font-medium">
                  {selectedOrder.billingPhone || customer?.phone || "N/A"}
                </span>
              </div>

              <div>
                <span className="text-gray-400 block text-[11px] uppercase font-semibold">
                  Ordered Date
                </span>
                <span className="text-gray-700 font-medium">
                  {formatDates(selectedOrder.orderDate)}
                </span>
              </div>

              <div>
                <span className="text-gray-400 block text-[11px] uppercase font-semibold">
                  Current Status
                </span>
                <span
                  className={`inline-block mt-0.5 px-2.5 py-0.5 text-xs font-bold rounded-full border ${
                    statusBadgeColor[selectedOrder.status] ||
                    "bg-gray-100 text-gray-800"
                  }`}
                >
                  {selectedOrder.status}
                </span>
              </div>

              <div>
                <span className="text-gray-400 block text-[11px] uppercase font-semibold">
                  Total Amount
                </span>
                <span className="text-base font-extrabold text-gray-900">
                  ₹ {selectedOrder.totalAmount?.toFixed(2) || "0.00"}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-gray-900 mb-2 flex items-center justify-between">
                <span>Ordered Items</span>
                <span className="text-xs font-normal text-gray-500">
                  {items.length} item(s)
                </span>
              </h4>

              {items.length > 0 ? (
                <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden bg-white">
                  {items.map((item, index) => {
                    const qty = item.quantity || 0;
                    const lineTotal =
                      item.totalPrice ?? (item.price || 0) * qty;
                    const unitPrice =
                      item.price ?? (qty > 0 ? lineTotal / qty : 0);

                    return (
                      <div
                        key={item.orderItemId || index}
                        className="p-3.5 flex items-center justify-between gap-3 hover:bg-gray-50/50"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={getProductImageUrl(item.productId)}
                            alt="Product"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src =
                                "https://placehold.co/80x80?text=Item";
                            }}
                            className="w-12 h-12 object-cover rounded-lg bg-gray-100 border border-gray-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 truncate">
                              Product ID: {item.productId}
                            </p>
                            <span className="inline-block mt-0.5 px-2 py-0.5 text-[11px] font-semibold bg-gray-100 text-gray-600 rounded">
                              Qty: {qty}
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
                <p className="text-xs text-gray-400 italic">No items found.</p>
              )}
            </div>
          </div>

          <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/70 flex justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-100"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  const updateOrderModal = () => {
    if (!updateShow || !selectedOrder) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs">
        <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/70">
            <div>
              <h3 className="font-bold text-gray-900 text-base">
                Update Order Status
              </h3>
              <p className="text-xs text-gray-500 font-mono">
                #{selectedOrder.orderId}
              </p>
            </div>
            <button
              type="button"
              onClick={handleUpdateClose}
              className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleOrderUpdate} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Order Status
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold text-gray-800"
              >
                {ORDER_STATUS_LIST.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3 bg-blue-50/60 rounded-xl text-xs text-blue-800 space-y-1">
              <p>
                <strong>Customer:</strong>{" "}
                {selectedOrder.customerResponseDto?.name || "N/A"}
              </p>
              <p>
                <strong>Total Amount:</strong> ₹{" "}
                {selectedOrder.totalAmount?.toFixed(2)}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={handleUpdateClose}
                className="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateLoading}
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-all disabled:opacity-50"
              >
                {updateLoading && (
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                )}
                <span>{updateLoading ? "Saving..." : "Save Status"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-4 sm:py-6 px-2 sm:px-4">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
            Orders Management
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            View customer orders and manage fulfillment status.
          </p>
        </div>
        {ordersData?.totalElements !== undefined && (
          <span className="self-start sm:self-auto text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
            Total Orders: {ordersData.totalElements}
          </span>
        )}
      </div>

      {ordersData && ordersData.content?.length > 0 ? (
        <InfiniteScroll
          dataLength={ordersData.content.length}
          next={loadNextPage}
          hasMore={!ordersData.last}
          loader={
            <div className="py-6 text-center text-xs font-semibold text-gray-400">
              Loading more orders...
            </div>
          }
          endMessage={
            <p className="py-6 text-center text-xs font-semibold text-gray-400">
              All orders loaded
            </p>
          }
          className="space-y-4"
        >
          {ordersData.content.map((order) => (
            <SingleOrderView
              key={order.orderId}
              order={order}
              openViewOrderModal={openViewOrderModal}
              openEditOrderModal={openEditOrderModal}
            />
          ))}
        </InfiniteScroll>
      ) : ordersData && ordersData.content?.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
          <p className="text-sm font-semibold text-gray-700">
            No orders placed yet
          </p>
          <p className="text-xs text-gray-400 mt-1">
            New orders from customers will show up here.
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 space-y-3">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-blue-600 border-t-transparent" />
          <p className="text-xs font-medium text-gray-400">Loading orders...</p>
        </div>
      )}

      {viewOrderModal()}
      {updateOrderModal()}
    </div>
  );
};

export default AdminOrders;
