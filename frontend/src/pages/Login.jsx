import React, { useContext, useState } from "react";
import SingleCartItemView from "../components/users/SingleCartItemView";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { addOrder } from "../services/order.service";
import UserContext from "../context/user.context";
import CartContext from "../context/cartContext";

const Cart = () => {
  const { cart, setCart, removeItem } = useContext(CartContext);
  const { userData } = useContext(UserContext);

  const [orderPlacedClick, setOrderPlacedClick] = useState(false);
  const [loading, setLoading] = useState(false);

  const [orderData, setOrderData] = useState({
    billingName: "",
    billingPhone: "",
    orderStatus: "PENDING",
    paymentStatus: "NOTPAID",
    cartId: "",
    userId: "",
  });

  const handleChange = (event, property) => {
    setOrderData({
      ...orderData,
      [property]: event.target.value,
    });
  };

  const clearData = () => {
    setOrderData({
      billingName: "",
      billingPhone: "",
      orderStatus: "PENDING",
      paymentStatus: "NOTPAID",
      cartId: "",
      userId: "",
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

    if (!orderData.orderStatus.trim()) {
      toast.error("Order status is required");
      return;
    }

    try {
      setLoading(true);

      const finalOrderData = {
        ...orderData,
        cartId: cart.cartId,
        userId: userData.user.userId,
      };

      console.log(finalOrderData);

      const data = await addOrder(finalOrderData);

      console.log(data);

      toast.success("Order Created Successfully!");

      setCart({
        ...cart,
        items: [],
      });

      clearData();
      setOrderPlacedClick(false);
    } catch (error) {
      console.log(error);
      toast.error("Error in creating order");
    } finally {
      setLoading(false);
    }
  };

  const getTotalCartAmount = () => {
    let amount = 0;

    cart.items.forEach((item) => {
      amount += item.totalPrice;
    });

    return amount;
  };

  const removeItemLocal = (itemId) => {
    removeItem(itemId);
  };

  const orderFormView = () => {
    return (
      <div className="w-full">
        <h3 className="mb-6 text-center text-2xl font-bold uppercase text-gray-800">
          Add Order
        </h3>

        <form onSubmit={submitForm} className="space-y-4">

          {/* Billing Name */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Billing Name
            </label>

            <input
              type="text"
              placeholder="Enter billing name"
              value={orderData.billingName}
              onChange={(event) => handleChange(event, "billingName")}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Billing Phone */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Billing Phone
            </label>

            <input
              type="tel"
              placeholder="Enter billing phone"
              value={orderData.billingPhone}
              onChange={(event) => handleChange(event, "billingPhone")}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Order Status */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Order Status
            </label>

            <select
              value={orderData.orderStatus}
              onChange={(event) => handleChange(event, "orderStatus")}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="PENDING">PENDING</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="SHIPPED">SHIPPED</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          {/* Payment Status */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Payment Status
            </label>

            <select
              value={orderData.paymentStatus}
              onChange={(event) => handleChange(event, "paymentStatus")}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="NOTPAID">NOTPAID</option>
              <option value="PAID">PAID</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap justify-center gap-3 pt-3">

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Please Wait..." : "Create Order"}
            </button>

            <button
              type="button"
              onClick={clearData}
              className="rounded-lg bg-red-600 px-6 py-3 font-semibold text-white transition hover:bg-red-700"
            >
              Reset
            </button>

          </div>
        </form>
      </div>
    );
  };

  const cartView = () => {
    return (
      <div className="mt-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:p-6">

        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-gray-700 md:text-3xl">
            Cart
          </h1>

          <h1 className="text-lg font-bold text-gray-700 md:text-2xl">
            {cart.items.length} Items
          </h1>
        </div>

        <div className="mt-6 space-y-4">
          {cart.items.map((item, index) => (
            <SingleCartItemView
              key={index}
              item={item}
              removeItemLocal={removeItemLocal}
            />
          ))}
        </div>

        <div className="mt-6 border-t border-gray-200 pt-5">
          <h3 className="text-right text-xl font-semibold text-gray-800">
            Total Amount:
            <span className="ml-2 text-green-600">
              ₹{getTotalCartAmount()}
            </span>
          </h3>
        </div>

        <div className="mt-5 text-center">
          {!orderPlacedClick && (
            <button
              onClick={() => setOrderPlacedClick(true)}
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Place Order
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">

      <div className={`grid grid-cols-1 gap-6 ${
        orderPlacedClick ? "lg:grid-cols-3" : "grid-cols-1"
      }`}>

        <div className={orderPlacedClick ? "lg:col-span-2" : "w-full"}>

          {cart &&
            (cart?.items?.length > 0 ? (
              cartView()
            ) : (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-8 text-center">
                <h3 className="mb-4 text-2xl font-bold text-red-700">
                  No item in cart
                </h3>

                <Link
                  to="/store"
                  className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                >
                  Go to Store
                </Link>
              </div>
            ))}

          {!cart && (
            <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-8 text-center">
              <h3 className="mb-4 text-2xl font-bold text-blue-700">
                You are not logged in. Login first
              </h3>

              <Link
                to="/login"
                className="inline-block rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
              >
                Login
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