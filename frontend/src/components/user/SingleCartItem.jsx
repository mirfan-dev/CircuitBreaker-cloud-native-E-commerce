import React, { useContext } from "react";
import { getProductImageUrl } from "../../services/helper.service";
import { toast } from "react-toastify";
import CartContext from "../../context/CartContext";

const FALLBACK_IMAGE = "https://placehold.co/150x150?text=Product";

const SingleCartItemView = ({ item }) => {
  const { addItem, removeItem } = useContext(CartContext);

  const prod = item?.product;
  const prodId = prod?.id || prod?.productId || item?.productId;
  const cartItemId = item?.cartItemId || item?.id;

  if (!item || !prodId) return null;

  const qty = Number(item.quantity) || 1;
  const lineTotal = Number(item.totalPrice) || 0;
  const unitPrice = prod
    ? prod.discountPrice ??
      prod.discountedPrice ??
      (Number(prod.discountPercentage) > 0
        ? Math.round(
            (prod.price - (prod.price * prod.discountPercentage) / 100) * 100
          ) / 100
        : prod.price)
    : Math.round((lineTotal / qty) * 100) / 100;

  const imageSrc =
    prod?.imageUrl && /^https?:\/\//i.test(prod.imageUrl)
      ? prod.imageUrl
      : getProductImageUrl(prodId);

  return (
    <div className="mb-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-sm sm:p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        {/* Product Image */}
        <div className="flex shrink-0 items-center justify-center md:w-20">
          <div className="flex h-[70px] w-[70px] items-center justify-center rounded-xl border border-gray-100 bg-gray-50 p-1.5">
            <img
              src={imageSrc}
              alt={prod?.title || "Product"}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
              className="h-full w-full object-contain"
            />
          </div>
        </div>

        {/* Product Details */}
        <div className="min-w-0 flex-1">
          <h5 className="text-base font-semibold text-gray-800 line-clamp-2">
            {prod?.title || `Product (${prodId})`}
          </h5>

          <div className="mt-2 grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
            <p className="mb-0">
              <span className="font-bold text-gray-900">{qty}</span>
              <span className="ml-1 text-gray-500">Quantity</span>
            </p>

            <div>
              <span className="text-xs text-gray-500">Price :</span>
              <span className="ml-2 font-bold text-emerald-600">
                ₹{Number(unitPrice || 0).toFixed(2)}
              </span>
            </div>

            <div>
              <span className="text-xs text-gray-500">Total Price :</span>
              <span className="ml-2 font-bold text-blue-600">
                ₹{lineTotal.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex w-full shrink-0 flex-col gap-2 md:w-36">
          <button
            type="button"
            onClick={() => removeItem(cartItemId)}
            className="w-full rounded-lg border border-red-500 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 active:scale-95"
          >
            Remove
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                const increaseQuantity = qty + 1;
                addItem(increaseQuantity, prodId, () => {
                  toast.success("Quantity increased", {
                    position: "top-right",
                  });
                });
              }}
              className="rounded-lg bg-emerald-600 py-1.5 text-sm font-bold text-white transition hover:bg-emerald-700 active:scale-95"
            >
              +
            </button>

            <button
              type="button"
              onClick={() => {
                const decreaseQuantity = qty - 1;
                if (decreaseQuantity > 0) {
                  addItem(decreaseQuantity, prodId, () => {
                    toast.success("Quantity decreased", {
                      position: "top-right",
                    });
                  });
                } else {
                  toast.info("Quantity cannot be less than 1");
                }
              }}
              className="rounded-lg bg-red-600 py-1.5 text-sm font-bold text-white transition hover:bg-red-700 active:scale-95"
            >
              -
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleCartItemView;
