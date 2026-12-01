import React, { useEffect, useRef, useState } from "react";
import { FaSearch } from "react-icons/fa";
import {
  getProductImageUrl,
  PRODUCT_PAGE_SIZE,
} from "../../services/helper.service";
import { Editor } from "@tinymce/tinymce-react";
import { toast } from "react-toastify";
import { getAllCategories } from "../../services/category.service";
import { getAllProducts, updateProduct, uploadProductImage } from "../../services/product.service";
import SingleProductView from "../../components/admin/SingleProductView";
import ShowHtml from "../../components/ShowHtml";

const ViewProduct = () => {
  const [product, setProduct] = useState(undefined);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentProduct, setCurrentProduct] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState(undefined);
  const [categoryChangeId, setCategoryChangeId] = useState("none");
  const [imageUpdate, setImageUpdate] = useState({
    image: undefined,
    imagePreview: undefined,
  });

  const editorRef = useRef(null);

  // View modal state
  const [show, setShow] = useState(false);
  const closeProductViewModal = () => setShow(false);
  const openProductViewModal = (event, prod) => {
    setCurrentProduct(prod);
    setShow(true);
  };

  // Edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const closeEditProductModal = () => setShowEditModal(false);
  const openEditProductModel = (event, prod) => {
    setCurrentProduct(prod);
    setCategoryChangeId(prod.category?.categoryId || "none");
    setShowEditModal(true);
  };

  useEffect(() => {
    getAllCategories(0, 1000)
      .then((data) => {
        setCategories(data);
      })
      .catch((error) => {
        console.error(error);
        toast.error("Error in loading categories");
      });
  }, []);

  useEffect(() => {
    getProduct(0, PRODUCT_PAGE_SIZE, "addedDate", "desc");
  }, []);

  const getProduct = (
    pageNumber = 0,
    pageSize = PRODUCT_PAGE_SIZE || 10,
    sortBy = "addedDate",
    sortDir = "desc"
  ) => {
    setLoading(true);
    getAllProducts(pageNumber, pageSize, sortBy, sortDir)
      .then((data) => {
        setProduct(data);
      })
      .catch((error) => {
        console.error(error);
        toast.error("Error in getting products");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleFieldChange = (event, property) => {
    setCurrentProduct({
      ...currentProduct,
      [property]: event.target.value,
    });
  };

  const handleUpdateFormSubmit = (event) => {
    event.preventDefault();
    if (!currentProduct.title || currentProduct.title.trim() === "") {
      toast.error("Product title is required");
      return;
    }
    if (!currentProduct.description || currentProduct.description.trim() === "") {
      toast.error("Product description is required");
      return;
    }
    if (Number(currentProduct.price) <= 0) {
      toast.error("Invalid Price (must be > 0)");
      return;
    }
    if (
      Number(currentProduct.discountPercentage) < 0 ||
      Number(currentProduct.discountPercentage) > 100
    ) {
      toast.error("Invalid discount percentage");
      return;
    }

    const prodId = currentProduct.productId || currentProduct.id;

    updateProduct(currentProduct, prodId).then((data) => {
      toast.success("Details updated successfully!");

      // Update image if changed
      if (imageUpdate.image && imageUpdate.imagePreview) {
        uploadProductImage(imageUpdate.image, prodId)
          .then((imageData) => {
            setCurrentProduct((prev) => ({
              ...prev,
              productImageName: imageData.imageName,
            }));
            toast.success("Image updated successfully");
            setImageUpdate({ image: undefined, imagePreview: undefined });
          })
          .catch((error) => {
            console.error(error);
            toast.error("Error in updating image");
          });
      }

      // Category update
      if (
        categoryChangeId !== "none" &&
        categoryChangeId !== currentProduct.category?.categoryId
      ) {
        udpateProductCategories(categoryChangeId, prodId)
          .then((catData) => {
            toast.success("Category Updated");
            setCurrentProduct((prev) => ({
              ...prev,
              category: catData.category,
            }));
          })
          .catch((error) => console.error(error));
      }

      // Update state locally
      const newArray = product.content.map((p) => {
        const id = p.productId || p.id;
        return id === prodId ? { ...p, ...data } : p;
      });

      setProduct({
        ...product,
        content: newArray,
      });

      closeEditProductModal();
    });
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type === "image/png" || file.type === "image/jpeg") {
      const reader = new FileReader();
      reader.onload = (r) => {
        setImageUpdate({
          imagePreview: r.target.result,
          image: file,
        });
      };
      reader.readAsDataURL(file);
    } else {
      toast.error("Invalid File! Please select a PNG or JPEG.");
      setImageUpdate({ image: undefined, imagePreview: undefined });
    }
  };

  const updateProductList = (productId) => {
    const newArray = product.content.filter(
      (p) => (p.productId || p.id) !== productId
    );
    setProduct({
      ...product,
      content: newArray,
    });
  };

  const searchProducts = () => {
    if (!searchQuery || searchQuery.trim() === "") {
      toast.warning("Please enter a search term");
      return;
    }

    searchProduct(searchQuery.trim())
      .then((data) => {
        if (Array.isArray(data)) {
          if (data.length === 0) {
            toast.info("No results found");
          } else {
            setProduct({
              content: data,
              totalElements: data.length,
              totalPages: 1,
              number: 0,
            });
          }
        }
      })
      .catch((error) => {
        console.error(error);
        toast.error("Error while searching products");
      });
  };

  /* ---------------- VIEW PRODUCT MODAL ---------------- */
  const viewProductModalView = () => {
    if (!show || !currentProduct) return null;
    const prodId = currentProduct.productId || currentProduct.id;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs">
        <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/70">
            <h3 className="font-bold text-gray-900 text-lg truncate pr-4">
              {currentProduct.title || currentProduct.name}
            </h3>
            <button
              onClick={closeProductViewModal}
              className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
            >
              ✕
            </button>
          </div>

          <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-sm">
            {/* Image Banner */}
            <div className="w-full flex justify-center bg-gray-50 rounded-xl p-3 border border-gray-100">
              <img
                src={getProductImageUrl(prodId)}
                alt="Product"
                onError={(e) => {
                  e.target.src = "https://placehold.co/400x300?text=Product";
                }}
                className="max-h-56 object-contain rounded-lg"
              />
            </div>

            {/* Details Table */}
            <div className="border border-gray-200 rounded-xl overflow-hidden text-xs sm:text-sm">
              <table className="min-w-full divide-y divide-gray-200">
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  <tr className="bg-gray-50/50">
                    <td className="px-4 py-2.5 font-semibold text-gray-500 w-1/3">Product ID</td>
                    <td className="px-4 py-2.5 font-mono text-gray-900">{prodId}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-semibold text-gray-500">Price</td>
                    <td className="px-4 py-2.5 font-bold text-gray-900">₹ {currentProduct.price}</td>
                  </tr>
                  <tr className="bg-gray-50/50">
                    <td className="px-4 py-2.5 font-semibold text-gray-500">Discount Percentage</td>
                    <td className="px-4 py-2.5 font-medium">{currentProduct.discountPercentage}%</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-semibold text-gray-500">Quantity</td>
                    <td className="px-4 py-2.5 font-medium">{currentProduct.quantity}</td>
                  </tr>
                  <tr className="bg-gray-50/50">
                    <td className="px-4 py-2.5 font-semibold text-gray-500">Live Status</td>
                    <td className="px-4 py-2.5 font-semibold">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] ${currentProduct.live ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
                        {currentProduct.live ? "Live" : "Draft"}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-semibold text-gray-500">Stock Availability</td>
                    <td className="px-4 py-2.5 font-semibold">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] ${currentProduct.stock ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
                        {currentProduct.stock ? "In Stock" : "Out of Stock"}
                      </span>
                    </td>
                  </tr>
                  <tr className="bg-gray-50/50">
                    <td className="px-4 py-2.5 font-semibold text-gray-500">Category</td>
                    <td className="px-4 py-2.5 font-medium">{currentProduct.category?.title || "None"}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Description Html View */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-1">Description</h4>
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs sm:text-sm text-gray-700 leading-relaxed">
                <ShowHtml htmlText={currentProduct.description} />
              </div>
            </div>
          </div>

          <div className="px-6 py-3 border-t border-gray-100 bg-gray-50/70 flex justify-end">
            <button
              onClick={closeProductViewModal}
              className="px-5 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-100"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  /* ---------------- EDIT PRODUCT MODAL ---------------- */
  const editProductModalView = () => {
    if (!showEditModal || !currentProduct) return null;
    const prodId = currentProduct.productId || currentProduct.id;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs">
        <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/70">
            <h3 className="font-bold text-gray-900 text-lg">Edit Product</h3>
            <button
              onClick={closeEditProductModal}
              className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleUpdateFormSubmit} className="flex flex-col flex-1 overflow-hidden">
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Product Title
                </label>
                <input
                  type="text"
                  value={currentProduct.title || ""}
                  onChange={(e) => handleFieldChange(e, "title")}
                  required
                  className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Price & Discount */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={currentProduct.price || ""}
                    onChange={(e) => handleFieldChange(e, "price")}
                    required
                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Discount (%)
                  </label>
                  <input
                    type="number"
                    value={currentProduct.discountPercentage || ""}
                    onChange={(e) => handleFieldChange(e, "discountPercentage")}
                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    value={currentProduct.quantity || ""}
                    onChange={(e) => handleFieldChange(e, "quantity")}
                    required
                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Image Preview & Upload */}
              <div className="p-3 bg-gray-50 rounded-xl border border-dashed border-gray-300 space-y-2">
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Product Image Banner
                </label>
                <div className="flex justify-center">
                  <img
                    src={
                      imageUpdate.imagePreview
                        ? imageUpdate.imagePreview
                        : getProductImageUrl(prodId)
                    }
                    alt="Preview"
                    className="h-36 object-contain rounded-lg"
                  />
                </div>
                <input
                  type="file"
                  accept="image/png, image/jpeg"
                  onChange={handleFileChange}
                  className="w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700"
                />
              </div>

              {/* Switches */}
              <div className="grid grid-cols-2 gap-4 p-3 bg-gray-50 rounded-xl border border-gray-200">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs sm:text-sm font-semibold text-gray-800">Live</span>
                  <input
                    type="checkbox"
                    checked={currentProduct.live || false}
                    onChange={() =>
                      setCurrentProduct({ ...currentProduct, live: !currentProduct.live })
                    }
                    className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer border-l border-gray-200 pl-4">
                  <span className="text-xs sm:text-sm font-semibold text-gray-800">In Stock</span>
                  <input
                    type="checkbox"
                    checked={currentProduct.stock || false}
                    onChange={() =>
                      setCurrentProduct({ ...currentProduct, stock: !currentProduct.stock })
                    }
                    className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
                  />
                </label>
              </div>

              {/* Category Select */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Category
                </label>
                <select
                  value={categoryChangeId}
                  onChange={(e) => setCategoryChangeId(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="none">None</option>
                  {categories?.content?.map((cat) => (
                    <option key={cat.categoryId || cat.id} value={cat.categoryId || cat.id}>
                      {cat.title || cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Rich Text Editor */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Product Description
                </label>
                <div className="border border-gray-300 rounded-xl overflow-hidden">
                  <Editor
                    apiKey="jyia2e9qfugomj2sc4jn4ptcfm0o1r1xi5nrt6dy22gde88b"
                    onInit={(evt, editor) => (editorRef.current = editor)}
                    value={currentProduct.description || ""}
                    init={{
                      height: 250,
                      menubar: false,
                      plugins: ["advlist", "autolink", "lists", "link", "charmap", "preview", "wordcount"],
                      toolbar: "undo redo | blocks | bold italic forecolor | bullist numlist outdent indent | removeformat",
                      content_style: "body { font-family:Inter,sans-serif; font-size:14px; }",
                    }}
                    onEditorChange={(content) =>
                      setCurrentProduct({ ...currentProduct, description: content })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-3 border-t border-gray-100 bg-gray-50/70 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeEditProductModal}
                className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-100"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-xl shadow-xs transition-all"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  /* ---------------- MAIN VIEW ---------------- */
  return (
    <div className="w-full max-w-6xl mx-auto py-4 sm:py-6 px-2 sm:px-4 space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            View Products
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Browse and manage your product listings.
          </p>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 w-full sm:w-80">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && searchProducts()}
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={searchProducts}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-xl transition-all shadow-xs"
          >
            Search
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-16 space-y-2">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-blue-600 border-t-transparent" />
          <p className="text-xs text-gray-400 font-medium">Loading products...</p>
        </div>
      )}

      {/* Products Table (Desktop) */}
      {!loading && product?.content?.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-xs sm:text-sm">
              <thead className="bg-gray-50 font-semibold text-gray-600">
                <tr>
                  <th className="px-4 py-3">SN</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Discount</th>
                  <th className="px-4 py-3">Live</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {product.content.map((prod, index) => (
                  <SingleProductView
                    key={prod.productId || prod.id || index}
                    index={index}
                    product={prod}
                    updateProductList={updateProductList}
                    openProductViewModal={openProductViewModal}
                    openEditProductModel={openEditProductModel}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {product.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between p-4 border-t border-gray-100 gap-2 text-xs">
              <span className="text-gray-500">
                Page {product.number + 1} of {product.totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  disabled={product.number === 0}
                  onClick={() => getProduct(0, PRODUCT_PAGE_SIZE, "addedDate", "desc")}
                  className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg disabled:opacity-40"
                >
                  First
                </button>
                <button
                  disabled={product.number === 0}
                  onClick={() => getProduct(product.number - 1, PRODUCT_PAGE_SIZE, "addedDate", "desc")}
                  className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg disabled:opacity-40"
                >
                  Prev
                </button>

                {[...Array(product.totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => getProduct(i, PRODUCT_PAGE_SIZE, "addedDate", "desc")}
                    className={`px-3 py-1.5 rounded-lg font-semibold ${
                      product.number === i
                        ? "bg-blue-600 text-white"
                        : "bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}

                <button
                  disabled={product.number === product.totalPages - 1}
                  onClick={() => getProduct(product.number + 1, PRODUCT_PAGE_SIZE, "addedDate", "desc")}
                  className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg disabled:opacity-40"
                >
                  Next
                </button>
                <button
                  disabled={product.last}
                  onClick={() => getProduct(product.totalPages - 1, PRODUCT_PAGE_SIZE, "addedDate", "desc")}
                  className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg disabled:opacity-40"
                >
                  Last
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {!loading && (!product || product.content?.length === 0) && (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
          <p className="text-sm font-semibold text-gray-700">No products found</p>
          <p className="text-xs text-gray-400 mt-1">Check back later or add new products.</p>
        </div>
      )}

      {/* Modals */}
      {viewProductModalView()}
      {editProductModalView()}
    </div>
  );
};

export default ViewProduct;