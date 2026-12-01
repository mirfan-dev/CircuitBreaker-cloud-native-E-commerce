import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { Editor } from "@tinymce/tinymce-react";
import { createProductWithCategory, getAllCategories } from "../../services/category.service";
import { createProduct, uploadProductImage } from "../../services/product.service";


const AddProduct = () => {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState(undefined);
  const [selectedCategoryId, setSelectedCategoryId] = useState("none");

  // Ref for rich text editor
  const editorRef = useRef(null);

  useEffect(() => {
    getAllCategories(0, 1000)
      .then((data) => {
        console.log(data);
        setCategories(data);
      })
      .catch((error) => {
        console.log(error);
        toast.error("Error in loading categories");
      });
  }, []);

  const [product, setProduct] = useState({
    title: "",
    description: "",
    price: 0,
    discountPercentage: 0,
    quantity: 1,
    stock: true,
    live: false,
    image: undefined,
    imagePreview: undefined,
  });

  const handleFieldChange = (event, property) => {
    setProduct({
      ...product,
      [property]: event.target.value,
    });
  };

  const clearForm = () => {
    if (editorRef.current) {
      editorRef.current.setContent("");
    }
    setProduct({
      title: "",
      description: "",
      price: 0,
      discountPercentage: 0,
      quantity: 1,
      stock: true,
      live: false,
      image: undefined,
      imagePreview: undefined,
    });
    setSelectedCategoryId("none");
  };

  const submitAddProductForm = (event) => {
    event.preventDefault();

    if (!product.title || product.title.trim() === "") {
      toast.error("Product title is required");
      return;
    }
    if (!product.description || product.description.trim() === "") {
      toast.error("Product description is required");
      return;
    }
    if (Number(product.price) <= 0) {
      toast.error("Invalid Price (must be greater than 0)");
      return;
    }
    if (
      Number(product.discountPercentage) < 0 ||
      Number(product.discountPercentage) > 100
    ) {
      toast.error("Discount percentage must be between 0 and 100");
      return;
    }

    setLoading(true);

    if (selectedCategoryId === "none") {
    createProduct(product)
        .then((data) => {
          console.log(data);
          if (!product.image) {
            toast.success("Product Added Successfully !!");
            clearForm();
            return;
          }

          return uploadProductImage(product.image, data.productId || data.id)
            .then((imgData) => {
              console.log(imgData);
              toast.success("Product & Image uploaded successfully");
              clearForm();
            })
            .catch((error) => {
              console.log(error);
              toast.error("Product added but image upload failed");
            });
        })
        .catch((error) => {
          console.log(error);
          toast.error("Error in creating product");
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      createProductWithCategory(product, selectedCategoryId)
        .then((data) => {
          console.log(data);
          toast.success("Product created in category !!");

          if (!product.image) {
            clearForm();
            return;
          }

          return uploadProductImage(product.image, data.productId || data.id)
            .then((data1) => {
              console.log(data1);
              toast.success("Image uploaded successfully");
              clearForm();
            })
            .catch((error) => {
              console.log(error);
              toast.error("Error in uploading image");
            });
        })
        .catch((error) => {
          console.log(error);
          toast.error("Error in creating product");
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type === "image/png" || file.type === "image/jpeg") {
      const reader = new FileReader();
      reader.onload = (r) => {
        setProduct((prev) => ({
          ...prev,
          imagePreview: r.target.result,
          image: file,
        }));
      };
      reader.readAsDataURL(file);
    } else {
      toast.error("Invalid File! Please select a PNG or JPEG image.");
      setProduct((prev) => ({
        ...prev,
        image: undefined,
        imagePreview: undefined,
      }));
      event.target.value = "";
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-4 sm:py-8 px-2 sm:px-6">
      <div className="bg-white rounded-2xl border border-gray-200/90 shadow-sm p-5 sm:p-8">
        {/* Title */}
        <div className="border-b border-gray-100 pb-4 mb-6 text-center">
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
            Add New Product
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Fill in the details below to add a product to your catalog.
          </p>
        </div>

        <form onSubmit={submitAddProductForm} className="space-y-5">
          {/* Product Title */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Product Title *
            </label>
            <input
              type="text"
              placeholder="e.g. Wireless Noise-Cancelling Headphones"
              onChange={(e) => handleFieldChange(e, "title")}
              value={product.title}
              required
              className="w-full px-3.5 py-2.5 text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Price & Discount Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Price (₹) *
              </label>
              <input
                type="number"
                step="any"
                min="0"
                placeholder="0.00"
                onChange={(e) => handleFieldChange(e, "price")}
                value={product.price}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Discount Percentage (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                placeholder="0"
                onChange={(e) => handleFieldChange(e, "discountPercentage")}
                value={product.discountPercentage}
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>
          </div>

          {/* Quantity & Category Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Quantity *
              </label>
              <input
                type="number"
                min="1"
                placeholder="1"
                onChange={(e) => handleFieldChange(e, "quantity")}
                value={product.quantity}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Category
              </label>
              <select
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              >
                <option value="none">None (General)</option>
                {categories?.content?.map((cat) => (
                  <option
                    key={cat.categoryId || cat.id}
                    value={cat.categoryId || cat.id}
                  >
                    {cat.title || cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Toggle Switches (Live & Stock) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50/80 rounded-xl border border-gray-200">
            {/* Live Toggle */}
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm font-semibold text-gray-800">
                Publish Product (Live)
              </span>
              <input
                type="checkbox"
                checked={product.live}
                onChange={(e) =>
                  setProduct({ ...product, live: e.target.checked })
                }
                className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
              />
            </label>

            {/* In Stock Toggle */}
            <label className="flex items-center justify-between cursor-pointer border-t sm:border-t-0 sm:border-l sm:pl-4 border-gray-200 pt-3 sm:pt-0">
              <span className="text-sm font-semibold text-gray-800">
                Available In Stock
              </span>
              <input
                type="checkbox"
                checked={product.stock}
                onChange={(e) =>
                  setProduct({ ...product, stock: e.target.checked })
                }
                className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
              />
            </label>
          </div>

          {/* Product Image Upload & Preview */}
          <div className="p-4 rounded-xl border border-dashed border-gray-300 bg-gray-50/50 space-y-3">
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
              Product Image Banner
            </label>

            {product.imagePreview && (
              <div className="flex flex-col items-center justify-center p-2 bg-white rounded-xl border border-gray-200 shadow-2xs">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  Image Preview
                </p>
                <img
                  src={product.imagePreview}
                  alt="Product Preview"
                  className="max-h-56 w-auto object-contain rounded-lg"
                />
              </div>
            )}

            <input
              type="file"
              accept="image/png, image/jpeg"
              onChange={handleFileChange}
              className="w-full text-xs text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
            />
          </div>

          {/* Product Description (Rich Text Editor) */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Product Description *
            </label>

            <div className="rounded-xl overflow-hidden border border-gray-300">
              <Editor
                apiKey="jyia2e9qfugomj2sc4jn4ptcfm0o1r1xi5nrt6dy22gde88b"
                onInit={(evt, editor) => (editorRef.current = editor)}
                init={{
                  height: 320,
                  menubar: false,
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
                    "wordcount",
                  ],
                  toolbar:
                    "undo redo | blocks | bold italic forecolor | " +
                    "alignleft aligncenter alignright alignjustify | " +
                    "bullist numlist outdent indent | removeformat",
                  content_style:
                    "body { font-family:Inter,Helvetica,Arial,sans-serif; font-size:14px; color:#374151 }",
                }}
                onEditorChange={(content) => {
                  setProduct((prev) => ({
                    ...prev,
                    description: content,
                  }));
                }}
              />
            </div>
          </div>

          {/* Action Buttons (Responsive on Mobile) */}
          <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={clearForm}
              className="w-full sm:w-auto px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-all"
            >
              Reset
            </button>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              )}
              <span>{loading ? "Adding..." : "Add Product"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;