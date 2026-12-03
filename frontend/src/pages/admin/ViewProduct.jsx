import React, { useEffect, useRef, useState } from "react";
import { FaSearch } from "react-icons/fa";
import {
  addProductImage,
  getAllProduct,
  searchProduct,
  udpateProductCategory,
  updateProduct,
} from "../../services/product.service";
import {
  getProductImageUrl,
  PRODUCT_PAGE_SIZE,
} from "../../services/helper.service";
import SingleProductView from "../../components/admin/SingleProductView";
import ShowHtml from "../../components/ShowHtml";
import { Editor } from "@tinymce/tinymce-react";
import { getAllCategroy } from "../../services/category.service";
import { toast } from "react-toastify";

const ViewProduct = () => {
  const [product, setProduct] = useState(undefined);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentProduct, setCurrentProduct] = useState(undefined);
  const [categories, setCategories] = useState(undefined);
  const [categoryChangeId, setCategoryChangeId] = useState("none");
  const [saving, setSaving] = useState(false);
  const [imageUpdate, setImageUpdate] = useState({
    image: undefined,
    imagePreview: undefined,
  });

  const editorRef = useRef(null);
  const [show, setShow] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    getAllCategroy(0, 1000)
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

  const closeProductViewModal = () => setShow(false);

  const openProductViewModal = (event, prod) => {
    setCurrentProduct(prod);
    setShow(true);
  };

  const closeEditProductModal = () => {
    setShowEditModal(false);
    setImageUpdate({ image: undefined, imagePreview: undefined });
  };

  const openEditProductModel = (event, prod) => {
    setCurrentProduct({ ...prod });
    setCategoryChangeId(
      prod.categoryId || prod.category?.id || prod.category?.categoryId || "none"
    );
    setImageUpdate({ image: undefined, imagePreview: undefined });
    setShowEditModal(true);
  };

  const handleFieldChange = (event, property) => {
    setCurrentProduct((prev) => ({
      ...prev,
      [property]: event.target.value,
    }));
  };

  const handleUpdateFormSubmit = async (event) => {
    event.preventDefault();
    if (!currentProduct?.title || currentProduct.title.trim() === "") {
      toast.error("Product title is required");
      return;
    }
    if (
      !currentProduct?.description ||
      currentProduct.description.trim() === ""
    ) {
      toast.error("Product description is required");
      return;
    }
    if (Number(currentProduct.price) <= 0) {
      toast.error("Invalid price");
      return;
    }
    const discount = Number(currentProduct.discountPercentage || 0);
    if (discount < 0 || discount > 100) {
      toast.error("Invalid discount percentage");
      return;
    }

    const qty = Number(currentProduct.stockQuantity ?? 0);
    if (qty < 0) {
      toast.error("Stock quantity cannot be negative");
      return;
    }

    const payload = {
      title: currentProduct.title.trim(),
      description: currentProduct.description,
      price: Number(currentProduct.price),
      discountPercentage: discount,
      stockQuantity: qty,
      inStock: Boolean(currentProduct.inStock) && qty > 0,
      live: Boolean(currentProduct.live),
      categoryId: categoryChangeId === "none" ? "" : categoryChangeId,
    };

    setSaving(true);
    try {
      let updatedProd = await updateProduct(payload, currentProduct.id);
      toast.success("Product details updated", { position: "top-right" });

      if (imageUpdate.image && imageUpdate.imagePreview) {
        try {
          updatedProd = await addProductImage(
            imageUpdate.image,
            currentProduct.id
          );
          toast.success("Image updated", { position: "top-right" });
          setImageUpdate({ image: undefined, imagePreview: undefined });
        } catch (err) {
          console.error(err);
          toast.error("Error in updating image", { position: "top-right" });
        }
      }

      if (
        categoryChangeId !== "none" &&
        categoryChangeId !==
          (currentProduct.categoryId ||
            currentProduct.category?.id ||
            currentProduct.category?.categoryId)
      ) {
        try {
          updatedProd = await udpateProductCategory(
            categoryChangeId,
            currentProduct.id
          );
          toast.success("Category updated", { position: "top-right" });
        } catch (err) {
          console.error(err);
          toast.error("Failed to update category");
        }
      }

      setCurrentProduct(updatedProd);
      setProduct((prev) =>
        prev
          ? {
              ...prev,
              content: prev.content.map((p) =>
                p.id === currentProduct.id ? updatedProd : p
              ),
            }
          : prev
      );
      closeEditProductModal();
    } catch (error) {
      console.error(error);
      toast.error(
        error?.response?.data?.message || "Failed to update product"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (
      file.type === "image/png" ||
      file.type === "image/jpeg" ||
      file.type === "image/jpg" ||
      file.type === "image/webp"
    ) {
      const reader = new FileReader();
      reader.onload = (r) => {
        setImageUpdate({
          imagePreview: r.target.result,
          image: file,
        });
      };
      reader.readAsDataURL(file);
    } else {
      toast.error("Invalid file! Please choose PNG, JPEG, or WebP.");
      setImageUpdate({ image: undefined, imagePreview: undefined });
    }
  };

  const getProduct = (
    pageNumber = 0,
    pageSize = PRODUCT_PAGE_SIZE,
    sortBy = "addedDate",
    sortDir = "desc"
  ) => {
    getAllProduct(pageNumber, pageSize, sortBy, sortDir)
      .then((data) => {
        setProduct({ ...data });
      })
      .catch((error) => {
        console.error(error);
        toast.error("Error in loading products");
      });
  };

  const updateProductList = (id) => {
    setProduct((prev) =>
      prev
        ? {
            ...prev,
            content: prev.content.filter((p) => p.id !== id),
          }
        : prev
    );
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
            toast.info("No result found");
            setProduct({ content: [], totalElements: 0, totalPages: 0, number: 0 });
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
        toast.error("Something went wrong while searching");
      });
  };

  const resetSearch = () => {
    setSearchQuery("");
    getProduct(0, PRODUCT_PAGE_SIZE, "addedDate", "desc");
  };

  const editProductModalView = () => {
    return (
      showEditModal &&
      currentProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6 backdrop-blur-xs">
          <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-6 py-4">
              <h3 className="text-lg font-bold text-gray-800">
                Update Product
              </h3>
              <button
                type="button"
                onClick={closeEditProductModal}
                className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-200 hover:text-gray-800"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleUpdateFormSubmit}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Product Title
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Here"
                    onChange={(event) => handleFieldChange(event, "title")}
                    value={currentProduct.title || ""}
                    className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                      Product Price
                    </label>
                    <input
                      type="number"
                      step="any"
                      placeholder="Enter Here"
                      onChange={(event) => handleFieldChange(event, "price")}
                      value={currentProduct.price ?? ""}
                      className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                      Discount Percentage (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="Enter Here"
                      onChange={(event) =>
                        handleFieldChange(event, "discountPercentage")
                      }
                      value={currentProduct.discountPercentage ?? 0}
                      className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Product Stock Quantity
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Enter Here"
                    onChange={(event) =>
                      handleFieldChange(event, "stockQuantity")
                    }
                    value={currentProduct.stockQuantity ?? 0}
                    className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div className="space-y-3 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-4">
                  <div className="text-center">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Image Preview
                    </p>
                    <img
                      src={
                        imageUpdate.imagePreview
                          ? imageUpdate.imagePreview
                          : getProductImageUrl(currentProduct.id)
                      }
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src =
                          "https://placehold.co/400x300?text=No+Image";
                      }}
                      className="mx-auto h-64 max-w-full rounded-lg object-contain"
                      alt={currentProduct.title || "Product preview"}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                      Upload New Image
                    </label>
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={handleFileChange}
                      className="w-full cursor-pointer text-xs text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-center justify-between">
                    <span className="text-sm font-semibold text-gray-700">
                      Live
                    </span>
                    <div className="relative inline-flex items-center">
                      <input
                        type="checkbox"
                        checked={Boolean(currentProduct.live)}
                        onChange={() =>
                          setCurrentProduct({
                            ...currentProduct,
                            live: !currentProduct.live,
                          })
                        }
                        className="peer sr-only"
                      />
                      <div className="h-6 w-11 rounded-full bg-gray-300 transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-blue-600 peer-checked:after:translate-x-5" />
                    </div>
                  </label>

                  <label className="flex cursor-pointer items-center justify-between border-t border-gray-200 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                    <span className="text-sm font-semibold text-gray-700">
                      In Stock
                    </span>
                    <div className="relative inline-flex items-center">
                      <input
                        type="checkbox"
                        checked={Boolean(currentProduct.inStock)}
                        onChange={() =>
                          setCurrentProduct({
                            ...currentProduct,
                            inStock: !currentProduct.inStock,
                          })
                        }
                        className="peer sr-only"
                      />
                      <div className="h-6 w-11 rounded-full bg-gray-300 transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-emerald-600 peer-checked:after:translate-x-5" />
                    </div>
                  </label>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Product Description
                  </label>
                  <div className="overflow-hidden rounded-xl border border-gray-300">
                    <Editor
                      apiKey="jyia2e9qfugomj2sc4jn4ptcfm0o1r1xi5nrt6dy22gde88b"
                      onInit={(evt, editor) => (editorRef.current = editor)}
                      init={{
                        height: 320,
                        menubar: true,
                        plugins: [
                          "advlist",
                          "autolink",
                          "lists",
                          "link",
                          "image",
                          "charmap",
                          "preview",
                          "anchor",
                          "searchreplace",
                          "visualblocks",
                          "code",
                          "fullscreen",
                          "insertdatetime",
                          "media",
                          "table",
                          "help",
                          "wordcount",
                        ],
                        toolbar:
                          "undo redo | blocks | " +
                          "bold italic forecolor | alignleft aligncenter " +
                          "alignright alignjustify | bullist numlist outdent indent | " +
                          "removeformat | help",
                        content_style:
                          "body { font-family:Helvetica,Arial,sans-serif; font-size:14px }",
                      }}
                      value={currentProduct.description || ""}
                      onEditorChange={(content) =>
                        setCurrentProduct((prev) => ({
                          ...prev,
                          description: content,
                        }))
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Select Category
                  </label>
                  <select
                    value={categoryChangeId}
                    onChange={(event) =>
                      setCategoryChangeId(event.target.value)
                    }
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="none">None</option>
                    {categories?.content?.map((cat) => (
                      <option
                        value={cat.categoryId || cat.id}
                        key={cat.categoryId || cat.id}
                      >
                        {cat.title || cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={closeEditProductModal}
                  className="rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-rose-700"
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )
    );
  };

  const viewProductModalView = () => {
    return (
      show &&
      currentProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6 backdrop-blur-xs">
          <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-6 py-4">
              <h3 className="text-lg font-bold text-gray-800">
                {currentProduct.title}
              </h3>
              <button
                type="button"
                onClick={closeProductViewModal}
                className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-200 hover:text-gray-800"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
              <div className="flex justify-center rounded-xl border border-gray-200 bg-gray-50 p-3">
                <img
                  src={getProductImageUrl(currentProduct.id)}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src =
                      "https://placehold.co/400x300?text=No+Image";
                  }}
                  className="h-72 max-w-full rounded-lg object-contain"
                  alt={currentProduct.title}
                />
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full border-collapse text-center text-sm text-gray-700">
                  <thead className="bg-gray-100 text-xs font-semibold uppercase text-gray-600">
                    <tr className="border-b border-gray-200">
                      <th className="border-r border-gray-200 px-4 py-3">
                        Info
                      </th>
                      <th className="px-4 py-3">Value</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-200 [&>tr:nth-child(even)]:bg-gray-50">
                    <tr>
                      <td className="border-r border-gray-200 px-4 py-3">
                        Product Id
                      </td>
                      <td className="px-4 py-3 font-bold">
                        {currentProduct.id}
                      </td>
                    </tr>
                    <tr>
                      <td className="border-r border-gray-200 px-4 py-3">
                        Stock Quantity
                      </td>
                      <td className="px-4 py-3 font-bold">
                        {currentProduct.stockQuantity}
                      </td>
                    </tr>
                    <tr>
                      <td className="border-r border-gray-200 px-4 py-3">
                        Price
                      </td>
                      <td className="px-4 py-3 font-bold">
                        ₹{currentProduct.price}
                      </td>
                    </tr>
                    <tr>
                      <td className="border-r border-gray-200 px-4 py-3">
                        Discount Percentage
                      </td>
                      <td className="px-4 py-3 font-bold">
                        {currentProduct.discountPercentage ?? 0}%
                      </td>
                    </tr>
                    <tr
                      className={
                        currentProduct.live ? "" : "bg-red-50 text-red-700"
                      }
                    >
                      <td className="border-r border-gray-200 px-4 py-3">
                        Live
                      </td>
                      <td className="px-4 py-3 font-bold">
                        {currentProduct.live ? "True" : "False"}
                      </td>
                    </tr>
                    <tr
                      className={
                        currentProduct.inStock ? "" : "bg-red-50 text-red-700"
                      }
                    >
                      <td className="border-r border-gray-200 px-4 py-3">
                        In Stock
                      </td>
                      <td className="px-4 py-3 font-bold">
                        {currentProduct.inStock ? "In Stock" : "Not in Stock"}
                      </td>
                    </tr>
                    <tr>
                      <td className="border-r border-gray-200 px-4 py-3">
                        Category
                      </td>
                      <td className="px-4 py-3 font-bold">
                        {currentProduct.category?.title ||
                          currentProduct.categoryId ||
                          "—"}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <ShowHtml htmlText={currentProduct.description} />
              </div>
            </div>

            <div className="flex justify-end border-t border-gray-200 bg-gray-50 px-6 py-3">
              <button
                type="button"
                onClick={closeProductViewModal}
                className="rounded-xl bg-gray-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )
    );
  };

  const totalPages = Math.max(product?.totalPages ?? 0, 0);

  const productView = () => (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <h4 className="mb-4 text-xl font-bold text-gray-800">View Products</h4>

      <div className="mb-5">
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Search Product
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && searchProducts()}
            className="w-full rounded-full border border-gray-300 px-4 py-2 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
          <button
            type="button"
            onClick={searchProducts}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            <FaSearch className="text-xs" />
            <span>Search</span>
          </button>
          {searchQuery && (
            <button
              type="button"
              onClick={resetSearch}
              className="rounded-full border border-gray-300 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 [&::-webkit-scrollbar]:hidden">
        <table className="w-full border-collapse text-center text-sm text-gray-700">
          <thead className="bg-gray-100 text-xs font-semibold uppercase tracking-wider text-gray-600">
            <tr className="border-b border-gray-200">
              <th className="px-3 py-3">SN</th>
              <th className="px-3 py-3">Title</th>
              <th className="px-3 py-3">Stock Quantity</th>
              <th className="px-3 py-3">Price</th>
              <th className="px-3 py-3">Discount</th>
              <th className="px-3 py-3">Live</th>
              <th className="px-3 py-3">In Stock</th>
              <th className="px-3 py-3">Category</th>
              <th className="px-3 py-3">Date</th>
              <th className="px-3 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 [&>tr:nth-child(even)]:bg-gray-50 [&>tr]:hover:bg-gray-100/70">
            {product?.content?.map((prod, index) => (
              <SingleProductView
                key={prod.id || index}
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

      {totalPages > 0 && (
        <div className="mt-4 flex justify-end">
          <nav
            aria-label="Product pagination"
            className="inline-flex items-center -space-x-px rounded-lg shadow-xs"
          >
            <button
              type="button"
              onClick={() =>
                getProduct(0, PRODUCT_PAGE_SIZE, "addedDate", "desc")
              }
              disabled={product.first || product.number === 0}
              className="rounded-l-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              &laquo;
            </button>

            <button
              type="button"
              onClick={() =>
                getProduct(
                  product.number - 1,
                  PRODUCT_PAGE_SIZE,
                  "addedDate",
                  "desc"
                )
              }
              disabled={product.number === 0}
              className="border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              &lsaquo;
            </button>

            {Array.from({ length: totalPages }, (_, item) => (
              <button
                key={item}
                type="button"
                onClick={() =>
                  getProduct(item, PRODUCT_PAGE_SIZE, "addedDate", "desc")
                }
                className={`border px-3 py-1.5 text-sm font-medium transition ${
                  product.number === item
                    ? "z-10 border-blue-600 bg-blue-600 text-white"
                    : "border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                {item + 1}
              </button>
            ))}

            <button
              type="button"
              onClick={() =>
                getProduct(
                  product.number + 1,
                  PRODUCT_PAGE_SIZE,
                  "addedDate",
                  "desc"
                )
              }
              disabled={product.number >= totalPages - 1}
              className="border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              &rsaquo;
            </button>

            <button
              type="button"
              onClick={() =>
                getProduct(
                  totalPages - 1,
                  PRODUCT_PAGE_SIZE,
                  "addedDate",
                  "desc"
                )
              }
              disabled={product.last || product.number >= totalPages - 1}
              className="rounded-r-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              &raquo;
            </button>
          </nav>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="w-full p-2 sm:p-4">
        {product ? (
          productView()
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center text-amber-800">
            <h3 className="text-lg font-semibold">Loading products...</h3>
          </div>
        )}
      </div>
      {viewProductModalView()}
      {editProductModalView()}
    </>
  );
};

export default ViewProduct;
