import React, { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiShoppingCart } from "react-icons/fi";
import { toast } from "react-toastify";
import { getProductById } from "../../services/product.service";
import { getProductImageUrl } from "../../services/helper.service";
import ShowHtml from "../../components/ShowHtml";
import CartContext from "../../context/CartContext";

const FALLBACK_IMAGE = "https://placehold.co/500x400?text=Product";

const ProductDetail = () => {
  const { productId } = useParams();
  const { addItem } = useContext(CartContext);
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getProductById(productId)
      .then((data) => setProduct(data))
      .catch((error) => {
        console.error("Failed to fetch product:", error);
        toast.error("Failed to load product details");
      })
      .finally(() => setLoading(false));
  }, [productId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-lg font-bold text-gray-800">Product not found</p>
        <Link
          to="/store"
          className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white"
        >
          Back to Store
        </Link>
      </div>
    );
  }

  const isInStock = product.inStock && (product.stockQuantity ?? 0) > 0;
  const hasDiscount = Number(product.discountPercentage) > 0;
  const effectivePrice =
    product.discountPrice ??
    (hasDiscount
      ? Math.round(
          (product.price - (product.price * product.discountPercentage) / 100) *
            100
        ) / 100
      : product.price);

  const imageSrc =
    product.imageUrl && /^https?:\/\//i.test(product.imageUrl)
      ? product.imageUrl
      : getProductImageUrl(product.id);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link
        to="/store"
        className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:underline"
      >
        <FiArrowLeft /> Back to Store
      </Link>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="flex items-center justify-center rounded-xl bg-gray-50 border border-gray-100 p-4">
          <img
            src={imageSrc}
            alt={product.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            className="max-h-80 w-auto object-contain rounded-lg"
          />
        </div>

        <div className="flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            {product.category?.title && (
              <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {product.category.title}
              </span>
            )}

            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
              {product.title}
            </h1>

            <div>
              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-semibold text-white ${
                  isInStock ? "bg-emerald-600" : "bg-rose-600"
                }`}
              >
                {isInStock
                  ? `In Stock (${product.stockQuantity} available)`
                  : "Out of Stock"}
              </span>
            </div>

            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-3xl font-extrabold text-emerald-600">
                ₹{effectivePrice}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-gray-400 line-through">
                    ₹{product.price}
                  </span>
                  <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white">
                    {product.discountPercentage}% OFF
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <label className="text-sm font-semibold text-gray-700">
                Quantity:
              </label>
              <input
                type="number"
                min={1}
                max={product.stockQuantity || 1}
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, Number(e.target.value) || 1))
                }
                className="w-24 rounded-lg border border-gray-300 px-3 py-2 text-sm text-center outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="button"
              disabled={!isInStock}
              onClick={() =>
                addItem(quantity, product.id, () =>
                  toast.success("Item added to cart!")
                )
              }
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-700 active:scale-95 transition-all disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FiShoppingCart size={18} />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </div>

      {product.description && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-3">
            Product Description
          </h2>
          <ShowHtml htmlText={product.description} />
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
