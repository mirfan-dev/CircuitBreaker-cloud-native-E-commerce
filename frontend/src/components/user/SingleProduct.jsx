import React from "react";
import { Link } from "react-router-dom";
import { getProductImageUrl } from "../../services/helper.service";
import { GrStatusGood } from "react-icons/gr";

const FALLBACK_IMAGE = "https://placehold.co/300x200?text=Product";

const SingleProductCart = ({ product }) => {
  if (!product) return null;

  const prodId = product.id || product.productId;
  const isInStock = product.inStock ?? product.stock;
  const hasDiscount = Number(product.discountPercentage) > 0;
  const discountedPrice =
    product.discountPrice ??
    product.discountedPrice ??
    (hasDiscount
      ? Math.round(
          product.price - (product.price * product.discountPercentage) / 100
        )
      : product.price);

  const imageSrc =
    product.imageUrl && /^https?:\/\//i.test(product.imageUrl)
      ? product.imageUrl
      : getProductImageUrl(prodId);

  return (
    <div className="group mx-auto flex h-full w-72 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs transition-shadow duration-300 hover:shadow-md">
      {/* Product Image */}
      <div className="flex h-[200px] items-center justify-center bg-gray-50/50 p-4">
        <img
          src={imageSrc}
          alt={product.title}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="max-h-full w-auto object-contain transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        {/* Title */}
        <h6 className="mb-2 min-h-[45px] text-center text-sm font-bold leading-snug text-gray-800 line-clamp-2">
          {product.title}
        </h6>

        {/* Stock Status */}
        <div className="mb-3 flex items-center justify-start gap-2">
          {isInStock && (
            <GrStatusGood className="shrink-0 text-base text-emerald-600" />
          )}
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold text-white ${
              isInStock ? "bg-emerald-600" : "bg-red-600"
            }`}
          >
            {isInStock ? "In Stock" : "Out of Stock"}
          </span>
        </div>

        {/* Price */}
        <div className="mb-4">
          <div className="flex flex-wrap items-center justify-end gap-2">
            {hasDiscount ? (
              <>
                <span className="text-lg font-bold text-emerald-600">
                  ₹{discountedPrice}
                </span>

                <span className="text-sm font-semibold text-gray-400 line-through">
                  ₹{product.price}
                </span>

                <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                  {product.discountPercentage}% OFF
                </span>
              </>
            ) : (
              <span className="text-xl font-bold text-emerald-600">
                ₹{product.price}
              </span>
            )}
          </div>
        </div>

        {/* View Product Button */}
        <Link
          to={`/store/product/${prodId}`}
          className="mt-auto block w-full rounded-full bg-emerald-600 px-4 py-2 text-center text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
        >
          View Product
        </Link>
      </div>
    </div>
  );
};

export default SingleProductCart;