import React, { useState } from "react";
import { toast } from "react-toastify";
import { createCategory } from "../../services/category.service";

const AddCategory = () => {
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState({
    title: "",
    description: "",
    coverImage: "",
  });

  const handleFieldChange = (event, property) => {
    setCategory({
      ...category,
      [property]: event.target.value,
    });
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();

    if (!category.title || category.title.trim() === "") {
      toast.error("Category title is required");
      return;
    }
    if (!category.description || category.description.trim() === "") {
      toast.error("Category description is required");
      return;
    }
    if (!category.coverImage || category.coverImage.trim() === "") {
      toast.error("Category Cover Image URL is required");
      return;
    }

    setLoading(true);
    createCategory(category)
      .then((data) => {
        console.log(data);
        toast.success("Category Added Successfully !!");
        setCategory({
          title: "",
          description: "",
          coverImage: "",
        });
      })
      .catch((error) => {
        console.log(error);
        toast.error("Error in creating category");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const clearData = () => {
    setCategory({
      title: "",
      description: "",
      coverImage: "",
    });
  };

  return (
    <div className="w-full max-w-2xl mx-auto py-4 sm:py-8 px-2 sm:px-6">
      <div className="bg-white rounded-2xl border border-gray-200/90 shadow-sm p-5 sm:p-8">
        {/* Header */}
        <div className="border-b border-gray-100 pb-4 mb-6 text-center sm:text-left">
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
            Add New Category
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Organize products by creating new categories.
          </p>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-5">
          {/* Category Title */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Category Title *
            </label>
            <input
              type="text"
              placeholder="e.g. Electronics, Clothing, Home Appliances"
              onChange={(event) => handleFieldChange(event, "title")}
              value={category.title}
              required
              className="w-full px-3.5 py-2.5 text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Category Cover Image URL */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Cover Image URL *
            </label>
            <input
              type="url"
              placeholder="https://example.com/category-banner.jpg"
              onChange={(event) => handleFieldChange(event, "coverImage")}
              value={category.coverImage}
              required
              className="w-full px-3.5 py-2.5 text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Optional Image Live Preview */}
          {category.coverImage && (
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 flex flex-col items-center">
              <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Image Preview
              </span>
              <img
                src={category.coverImage}
                alt="Category Cover Preview"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
                className="max-h-40 w-full object-cover rounded-lg shadow-2xs"
              />
            </div>
          )}

          {/* Category Description */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Category Description *
            </label>
            <textarea
              rows={4}
              placeholder="Brief description about the category..."
              onChange={(event) => handleFieldChange(event, "description")}
              value={category.description}
              required
              className="w-full px-3.5 py-2.5 text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            ></textarea>
          </div>

          {/* Buttons: Stacked full-width on mobile, side-by-side on tablet/desktop */}
          <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={clearData}
              className="w-full sm:w-auto px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-50 hover:bg-rose-100 active:scale-95 rounded-xl transition-all"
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
              <span>{loading ? "Adding..." : "Add Category"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCategory;