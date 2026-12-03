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
import {
  getAllCategroy,
  updateCategory,
} from "../../services/category.service";
import { toast } from "react-toastify";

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

  useEffect(() => {
    getAllCategroy(0, 1000)
      .then((data) => {
        console.log(data);
        setCategories(data);
      })
      .catch((error) => {
        console.log(error);
        toast.error("Error in loading categories");
      });
  }, []);

  // for rich text editor
  const editorRef = useRef(null);

  // view product state variable
  const [show, setShow] = useState(false);

  const closeProductViewModal = () => {
    setShow(false);
  };
  const openProductViewModal = (event, prod) => {
    setCurrentProduct(prod);
    setShow(true);
  };

  // edit product state variable
  const [showEditModal, setShowEditModal] = useState(false);

  const closeEditProductModal = () => {
    setShowEditModal(false);
  };
  const openEditProductModel = (event, prod) => {
    setCurrentProduct(prod);
    setCategoryChangeId(
      prod.categoryId || prod.category?.categoryId || "none"
    );
    setShowEditModal(true);
  };

  const handleFieldChange = (event, property) => {
    event.preventDefault();
    setCurrentProduct({
      ...currentProduct,
      [property]: event.target.value,
    });
  };

  const handleUpdateFormSubmit = (event) => {
    event.preventDefault();
    if (
      currentProduct.title === undefined ||
      currentProduct.title.trim() === ""
    ) {
      toast.success("Product title is required");
      return;
    }
    if (
      currentProduct.description === undefined ||
      currentProduct.description.trim() === ""
    ) {
      toast.success("Product description is required");
      return;
    }

    if (currentProduct.price <= 0) {
      toast.success("Invalid Price");
      return;
    }
    if (
      Number(currentProduct.discountPercentage) < 0 ||
      Number(currentProduct.discountPercentage) > 100
    ) {
      toast.error("Invalid Discount Percentage");
      return;
    }

    // form submit api call
    updateProduct(currentProduct, currentProduct.id).then((data) => {
      console.log(data);

      toast.success("Detail updated ", {
        position: "top-right",
      });

      // update image also...
      if (imageUpdate.image && imageUpdate.imagePreview) {
        addProductImage(imageUpdate.image, currentProduct.id)
          .then((imageData) => {
            console.log(imageData);
            setCurrentProduct({
              ...currentProduct,
              imageUrl: imageData.imageUrl || imageData.imageName,
            });
            toast.success("image updaed", {
              position: "top-right",
            });

            setImageUpdate({
              image: undefined,
              imagePreview: undefined,
            });
          })
          .catch((error) => {
            console.log(error);
            toast.error("Error in updating image", {
              position: "top-right",
            });
          });
      }

      // category update:
      if (
        categoryChangeId === "none" ||
        categoryChangeId ===
          (currentProduct.categoryId || currentProduct.category?.categoryId)
      ) {
      } else {
        udpateProductCategory(categoryChangeId, currentProduct.id)
          .then((catData) => {
            console.log(catData);
            toast.success("Category Updated ", {
              position: "top-right",
            });
            setCurrentProduct({
              ...currentProduct,
              categoryId: categoryChangeId,
              category: catData.category,
            });

            const newArray = product.content.map((p) => {
              if (p.id === currentProduct.id) return catData;
              return p;
            });

            setProduct({
              ...product,
              content: newArray,
            });
          })
          .catch((error) => {
            console.log(error);
          });
      }

      const newArray = product.content.map((p) => {
        if (p.id === currentProduct.id) return data;
        return p;
      });

      setProduct({
        ...product,
        content: newArray,
      });
    });
  };

  const handleFileChange = (event) => {
    event.preventDefault();
    const file = event.target.files?.[0];
    if (!file) return;

    console.log(file);
    if (file.type === "image/png" || file.type === "image/jpeg") {
      // preview show
      const reader = new FileReader();
      reader.onload = (r) => {
        setImageUpdate({
          imagePreview: r.target.result,
          image: file,
        });

        console.log(r.target.result);
      };

      reader.readAsDataURL(file);
    } else {
      toast.error("Invalid File !!");
      setImageUpdate({
        image: undefined,
        imagePreview: undefined,
      });
    }
  };

  useEffect(() => {
    getProduct(0, PRODUCT_PAGE_SIZE, "addedDate", "desc");
  }, []);

  const getProduct = (
    pageNumber = 0,
    pageSize = 10,
    sortBy = "addedDate",
    sortDir = "desc"
  ) => {
    getAllProduct(pageNumber, pageSize, sortBy, sortDir)
      .then((data) => {
        console.log(data);
        setProduct({
          ...data,
        });
      })
      .catch((error) => {
        console.log(error);
        toast.error("Error in getting user data");
      });
  };

  const updateProductList = (id) => {
    const newArray = product.content.filter((p) => p.id != id);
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
        console.log("Search results:", data);
        if (Array.isArray(data)) {
          if (data.length === 0) {
            toast.info("No result found");
            setProduct(null);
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
        console.log(error);
        toast.error("Something went wrong");
      });
  };

  const editProductModalView = () => {
    return (
      showEditModal &&
      currentProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6 backdrop-blur-xs">
          <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* Modal Header */}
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

            {/* Modal Body */}
            <form
              onSubmit={handleUpdateFormSubmit}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
                {/* Title */}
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

                {/* Price & Discount */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                      Product Price
                    </label>
                    <input
                      type="number"
                      placeholder="Enter Here"
                      onChange={(event) => handleFieldChange(event, "price")}
                      value={currentProduct.price ?? ""}
                      className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                      Product discountPercentage
                    </label>
                    <input
                      type="number"
                      placeholder="Enter Here"
                      onChange={(event) => {
                        handleFieldChange(event, "discountPercentage");
                      }}
                      value={currentProduct.discountPercentage ?? 0}
                      className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>

                {/* Product Stock Quantity */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Product Stock Quantity
                  </label>
                  <input
                    type="number"
                    placeholder="Enter Here"
                    onChange={(event) =>
                      handleFieldChange(event, "stockQuantity")
                    }
                    value={currentProduct.stockQuantity ?? 0}
                    className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                {/* Product Image */}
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
                      className="mx-auto h-[400px] max-w-full rounded-lg object-contain"
                      alt=""
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                      Select Product
                    </label>
                    <input
                      type="file"
                      onChange={(event) => handleFileChange(event)}
                      className="w-full cursor-pointer text-xs text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
                    />
                  </div>
                </div>

                {/* Live & In Stock Switches */}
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

                {/* Description */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Product Description
                  </label>
                  <div className="overflow-hidden rounded-xl border border-gray-300">
                    <Editor
                      apiKey="jyia2e9qfugomj2sc4jn4ptcfm0o1r1xi5nrt6dy22gde88b"
                      onInit={(evt, editor) => (editorRef.current = editor)}
                      init={{
                        height: 380,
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
                          "code",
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
                      onEditorChange={() =>
                        setCurrentProduct({
                          ...currentProduct,
                          description: editorRef.current.getContent(),
                        })
                      }
                    />
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Select Category
                  </label>
                  <select
                    value={categoryChangeId}
                    onChange={(event) => {
                      setCategoryChangeId(event.target.value);
                    }}
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="none">None</option>
                    {categories &&
                      categories.content.map((cat) => (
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

              {/* Modal Footer */}
              <div className="flex items-center justify-center gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-700"
                >
                  Save Changes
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
            {/* Modal Header */}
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

            {/* Modal Body */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
              {/* Image */}
              <div className="flex justify-center rounded-xl border border-gray-200 bg-gray-50 p-3">
                <img
                  src={getProductImageUrl(currentProduct.id)}
                  className="h-[400px] max-w-full rounded-lg object-contain"
                  alt=""
                />
              </div>

              {/* Information Table */}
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
                        {currentProduct.price} ₹
                      </td>
                    </tr>
                    <tr>
                      <td className="border-r border-gray-200 px-4 py-3">
                        Discount Percentage
                      </td>
                      <td className="px-4 py-3 font-bold">
                        {currentProduct.discountPercentage} %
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
                          currentProduct.categoryId}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Description */}
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <ShowHtml htmlText={currentProduct.description} />
              </div>
            </div>

            {/* Modal Footer */}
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

  const productView = () => {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <h4 className="mb-4 text-xl font-bold text-gray-800">View Products</h4>

        {/* Search Product */}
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
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-gray-200 [&::-webkit-scrollbar]:hidden">
          <table className="w-full border-collapse text-center text-sm text-gray-700">
            <thead className="bg-gray-100 text-xs font-semibold uppercase tracking-wider text-gray-600">
              <tr className="border-b border-gray-200">
                <th className="px-3 py-3">SN</th>
                <th className="px-3 py-3">Title</th>
                <th className="px-3 py-3">Stock Quantity</th>
                <th className="px-3 py-3">Price</th>
                <th className="px-3 py-3">Discount Percentage</th>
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

        {/* Pagination */}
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
  };

  return (
    <>
      <div className="w-full p-4 sm:p-6">
        {product ? (
          productView()
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center text-amber-800">
            <h3 className="text-lg font-semibold">Product not Found</h3>
          </div>
        )}
      </div>
      {viewProductModalView()}
      {editProductModalView()}
    </>
  );
};

export default ViewProduct;