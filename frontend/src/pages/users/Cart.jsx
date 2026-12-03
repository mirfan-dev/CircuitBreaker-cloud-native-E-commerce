import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import SingleCartItemView from "../../components/user/SingleCartItem";
import { placeOrder } from "../../services/order.service";
import UserContext from "../../context/user.context";
import CartContext from "../../context/CartContext";

const Cart = () => {
  const { cart, setCart } = useContext(CartContext);
  const { userData, isLogin } = useContext(UserContext);
  const navigate = useNavigate();

  const [orderPlacedClick, setOrderPlacedClick] = useState(false);
  const [loading, setLoading] = useState(false);

  const user = userData?.user;
  const customerId = user?.id || user?.userId;

  const [orderData, setOrderData] = useState({
    billingName: user?.name || "",
    billingPhone: user?.phone || "",
    paymentStatus: "NOTPAID",
  });

  const handleChange = (event, property) => {
    setOrderData((prev) => ({
      ...prev,
      [property]: event.target.value,
    }));
  };

  const clearData = () => {
    setOrderData({
      billingName: user?.name || "",
      billingPhone: user?.phone || "",
      paymentStatus: "NOTPAID",
    });
  };

  const submitForm = async (event) => {
    event.preventDefault();

    if (!orderData.billingName.trim()) {
      toast.error("Billing name is required");
      return;
    }

    if (!orderData.billingPhone.trim()) {
      toast.error("Billing phone is required");
      return;
    }

    if (!cart?.cartId || !customerId) {
      toast.error("Cart or customer session is missing");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        customerId,
        cartId: cart.cartId,
        billingName: orderData.billingName.trim(),
        billingPhone: orderData.billingPhone.trim(),
        paymentStatus: orderData.paymentStatus,
      };

      await placeOrder(payload);
      toast.success("Order placed successfully!");

      setCart((prev) => (prev ? { ...prev, items: [] } : { items: [] }));
      clearData();
      setOrderPlacedClick(false);
      navigate("/users/orders");
    } catch (error) {
      console.error("Order creation failed:", error);
      toast.error(
        error?.response?.data?.message || "Error in creating order"
      );
    } finally {
      setLoading(false);
    }
  };

  const getTotalCartAmount = () => {
    const total = (cart?.items || []).reduce(
      (sum, item) => sum + (Number(item.totalPrice) || 0),
      0
    );
    return Math.round(total * 100) / 100;
  };

  const orderFormView = () => (
    <div className="w-full">
      <h3 className="mb-6 text-center text-xl font-bold uppercase text-gray-800">
        Checkout Details
      </h3>

      <form onSubmit={submitForm} className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Billing Name
          </label>
          <input
            type="text"
            placeholder="Enter billing name"
            value={orderData.billingName}
            onChange={(event) => handleChange(event, "billingName")}
            required
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Billing Phone
          </label>
          <input
            type="tel"
            placeholder="Enter billing phone"
            value={orderData.billingPhone}
            onChange={(event) => handleChange(event, "billingPhone")}
            required
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Payment Status
          </label>
          <select
            value={orderData.paymentStatus}
            onChange={(event) => handleChange(event, "paymentStatus")}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="NOTPAID">Cash on Delivery (NOTPAID)</option>
            <option value="PAID">Paid Online (PAID)</option>
          </select>
        </div>

        <div className="rounded-xl bg-gray-50 p-3 text-sm text-gray-700 flex items-center justify-between border border-gray-200">
          <span className="font-medium">Order Total</span>
          <span className="font-extrabold text-emerald-600">
            ₹{getTotalCartAmount().toFixed(2)}
          </span>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-3">
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Placing Order..." : "Confirm Order"}
          </button>

          <button
            type="button"
            onClick={clearData}
            className="rounded-lg bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-rose-700"
          >
            Reset
          </button>
        </div>
      </form>
    </div>
  );

  const cartView = () => (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:p-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-700 md:text-3xl">Cart</h1>
        <h2 className="text-lg font-bold text-gray-700 md:text-2xl">
          {cart.items.length} Item{cart.items.length !== 1 ? "s" : ""}
        </h2>
      </div>

      <div className="mt-6 space-y-4">
        {cart.items.map((item, index) => (
          <SingleCartItemView key={item.cartItemId || index} item={item} />
        ))}
      </div>

      <div className="mt-6 border-t border-gray-200 pt-5">
        <h3 className="text-right text-xl font-semibold text-gray-800">
          Total Amount:
          <span className="ml-2 text-emerald-600">
            ₹{getTotalCartAmount().toFixed(2)}
          </span>
        </h3>
      </div>

      <div className="mt-5 text-center">
        {!orderPlacedClick && (
          <button
            type="button"
            onClick={() => setOrderPlacedClick(true)}
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Proceed to Checkout
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div
        className={`grid grid-cols-1 gap-6 ${
          orderPlacedClick ? "lg:grid-cols-3" : ""
        }`}
      >
        <div className={orderPlacedClick ? "lg:col-span-2" : "w-full"}>
          {!isLogin || !cart ? (
            <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-8 text-center">
              <h3 className="mb-4 text-2xl font-bold text-blue-700">
                You are not logged in. Login first
              </h3>
              <Link
                to="/login"
                className="inline-block rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
              >
                Login
              </Link>
            </div>
          ) : cart?.items?.length > 0 ? (
            cartView()
          ) : (
            <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-8 text-center">
              <h3 className="mb-4 text-2xl font-bold text-rose-700">
                No items in cart
              </h3>
              <Link
                to="/store"
                className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Go to Store
              </Link>
            </div>
          )}
        </div>

        {orderPlacedClick && cart?.items?.length > 0 && (
          <div className="h-fit rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            {orderFormView()}
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
