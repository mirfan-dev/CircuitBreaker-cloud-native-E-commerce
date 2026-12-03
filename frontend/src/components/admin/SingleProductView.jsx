import React from "react";
import { BsFillPencilFill } from "react-icons/bs";
import { GrFormView } from "react-icons/gr";
import { MdDelete } from "react-icons/md";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { deleteProduct } from "../../services/product.service";

const SingleProductView = ({
  index,
  product,
  updateProductList,
  openProductViewModal,
  openEditProductModel,
}) => {
  const prodId = product.productId || product.id;

  const formatDate = (time) => {
    if (!time) return "—";
    const date = new Date(time);
    return isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
  };

  // Subtle Tailwind background depending on Live and Stock status
  const getRowBackground = () => {
    if (product.live && product.stock) {
      return "hover:bg-emerald-50/50 bg-white";
    } else if (!product.live) {
      return "bg-rose-50/40 hover:bg-rose-50/70";
    } else if (!product.stock) {
      return "bg-amber-50/40 hover:bg-amber-50/70";
    }
    return "hover:bg-gray-50 bg-white";
  };

  const deleteProductLocal = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#2563eb",
      cancelButtonColor: "#e11d48",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteProduct(id)
          .then(() => {
            toast.success("Product deleted successfully");
            updateProductList(id);
          })
          .catch((error) => {
            console.error(error);
            toast.error("Error in deleting product");
          });
      }
    });
  };

  return (
    <tr
      className={`border-b border-gray-100 transition-colors ${getRowBackground()}`}
    >
      {/* Index */}
      <td className="px-3 sm:px-4 py-3 font-semibold text-gray-500 text-xs">
        {index + 1}
      </td>

      {/* Title */}
      <td className="px-3 sm:px-4 py-3 font-medium text-gray-900 max-w-[180px] truncate">
        {product.title || product.name}
      </td>

      {/* Quantity */}
      <td className="px-3 sm:px-4 py-3 text-gray-600 text-xs sm:text-sm">
        {product.stockQuantity}
      </td>

      {/* Price */}
      <td className="px-3 sm:px-4 py-3 font-bold text-gray-900 whitespace-nowrap text-xs sm:text-sm">
        ₹{product.price}
      </td>

      {/* Discount Percentage */}
      <td className="px-3 sm:px-4 py-3 text-gray-600 text-xs whitespace-nowrap">
        {product.discountPercentage ? `${product.discountPercentage}%` : "0%"}
      </td>

      {/* Live Badge */}
      <td className="px-3 sm:px-4 py-3 whitespace-nowrap">
        <span
          className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded-full border ${
            product.live
              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
              : "bg-gray-100 text-gray-600 border-gray-200"
          }`}
        >
          {product.live ? "Live" : "Draft"}
        </span>
      </td>

      {/* Stock Badge */}
      <td className="px-3 sm:px-4 py-3 whitespace-nowrap">
        <span
          className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded-full border ${
            product.stock
              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
              : "bg-rose-100 text-rose-800 border-rose-200"
          }`}
        >
          {product.stock ? "In Stock" : "Out of Stock"}
        </span>
      </td>

      {/* Category */}
      <td className="px-3 sm:px-4 py-3 text-xs text-gray-600 max-w-[120px] truncate">
        {product.category?.title || product.category?.name || "—"}
      </td>

      {/* Date */}
      <td className="px-3 sm:px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
        {formatDate(product.addedDate || product.createdAt)}
      </td>

      {/* Actions */}
      <td className="px-3 sm:px-4 py-3 text-right whitespace-nowrap">
        <div className="inline-flex items-center gap-1.5 bg-white/80 p-1 rounded-xl border border-gray-100 shadow-2xs">
          {/* View */}
          <button
            type="button"
            title="View Details"
            onClick={(event) => openProductViewModal(event, product)}
            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg active:scale-95 transition-all"
          >
            <GrFormView size={20} />
          </button>

          {/* Edit */}
          <button
            type="button"
            title="Edit Product"
            onClick={(event) => openEditProductModel(event, product)}
            className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg active:scale-95 transition-all"
          >
            <BsFillPencilFill size={14} />
          </button>

          {/* Delete */}
          <button
            type="button"
            title="Delete Product"
            onClick={() => deleteProductLocal(prodId)}
            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg active:scale-95 transition-all"
          >
            <MdDelete size={17} />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default SingleProductView;