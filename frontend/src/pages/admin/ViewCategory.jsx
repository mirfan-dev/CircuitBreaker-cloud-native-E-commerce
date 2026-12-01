import React, { useEffect, useState } from "react";

import { toast } from "react-toastify";
import Swal from "sweetalert2";
import InfiniteScroll from "react-infinite-scroll-component";
import { deleteCategory, getAllCategories, updateCategory, updateCategoryOfProduct } from "../../services/category.service";
import SingleCategoryView from "../../components/admin/SingleCategoryView";

const ViewCategory = () => {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);

  // View modal state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  // Update modal state
  const [showUpdate, setShowUpdate] = useState(false);
  const handleCloseUpdate = () => setShowUpdate(false);
  const handleShowUpdate = () => setShowUpdate(true);

  const [categories, setCategories] = useState({
    content: [],
    lastPage: false,
  });
  const [loading, setLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  // Initial load
  useEffect(() => {
    setLoading(true);
    getAllCategories(0)
      .then((data) => {
        setCategories(data);
      })
      .catch((error) => {
        console.error(error);
        toast.error("Error in loading category data");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Infinite scroll next page
  useEffect(() => {
    if (currentPage > 0) {
      getAllCategories(currentPage)
        .then((data) => {
          setCategories((prev) => ({
            ...data,
            // Fixed: Safely append new content without mutating array
            content: [...prev.content, ...data.content],
          }));
        })
        .catch((error) => {
          console.error(error);
          toast.error("Error in loading category data");
        });
    }
  }, [currentPage]);

  const deleteCategoryMain = (categoryId) => {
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
        deleteCategory(categoryId)
          .then(() => {
            toast.success("Category Deleted Successfully");
            setCategories((prev) => ({
              ...prev,
              content: prev.content.filter(
                (c) => (c.categoryId || c.id) !== categoryId
              ),
            }));
          })
          .catch((error) => {
            console.error(error);
            toast.error("Something went wrong while deleting");
          });
      }
    });
  };

  const loadNextPage = () => {
    setCurrentPage((prev) => prev + 1);
  };

  const handleView = (category) => {
    setSelectedCategory(category);
    handleShow();
  };

  const handleUpdate = (category) => {
    setSelectedCategory({ ...category });
    handleShowUpdate();
  };

  const updateCategoryClicked = (event) => {
    event.preventDefault();
    setUpdateLoading(true);

    updateCategoryOfProduct(selectedCategory)
      .then((data) => {
        toast.success("Category Updated Successfully");
        setCategories((prev) => ({
          ...prev,
          content: prev.content.map((cat) => {
            const catId = cat.categoryId || cat.id;
            const selectedId =
              selectedCategory.categoryId || selectedCategory.id;
            if (catId === selectedId) {
              return {
                ...cat,
                title: data.title || selectedCategory.title,
                description: data.description || selectedCategory.description,
                coverImage: data.coverImage || selectedCategory.coverImage,
              };
            }
            return cat;
          }),
        }));
        handleCloseUpdate();
      })
      .catch((error) => {
        console.error(error);
        toast.error("Error in updating category");
      })
      .finally(() => {
        setUpdateLoading(false);
      });
  };

  const handleFieldChange = (event, property) => {
    setSelectedCategory({
      ...selectedCategory,
      [property]: event.target.value,
    });
  };

  /* ------------------- VIEW MODAL (Tailwind) ------------------- */
  const modalView = () => {
    if (!show || !selectedCategory) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
        <div className="bg-white w-full max-w-lg max-h-[90vh] rounded-2xl shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/60">
            <h3 className="font-bold text-gray-900 text-lg">
              {selectedCategory.title}
            </h3>
            <button
              type="button"
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="p-6 overflow-y-auto space-y-4">
            {selectedCategory.coverImage && (
              <div className="rounded-xl overflow-hidden bg-gray-50 border border-gray-200">
                <img
                  src={selectedCategory.coverImage}
                  alt={selectedCategory.title}
                  className="w-full h-56 object-cover"
                />
              </div>
            )}
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">
                Description
              </span>
              <p className="text-sm text-gray-700 leading-relaxed text-justify">
                {selectedCategory.description}
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-3 border-t border-gray-100 bg-gray-50/60 flex justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-100 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  /* ------------------- UPDATE MODAL (Tailwind) ------------------- */
  const modalUpdate = () => {
    if (!showUpdate || !selectedCategory) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
        <div className="bg-white w-full max-w-lg max-h-[90vh] rounded-2xl shadow-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/60">
            <h3 className="font-bold text-gray-900 text-lg">Update Category</h3>
            <button
              type="button"
              onClick={handleCloseUpdate}
              className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Form Body */}
          <form onSubmit={updateCategoryClicked} className="flex flex-col flex-1 overflow-hidden">
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {/* Category Title */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Category Title
                </label>
                <input
                  type="text"
                  placeholder="Enter Title"
                  onChange={(e) => handleFieldChange(e, "title")}
                  value={selectedCategory.title || ""}
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>

              {/* Cover Image URL */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Category Cover Image URL
                </label>
                <input
                  type="text"
                  placeholder="Enter Cover Image URL"
                  onChange={(e) => handleFieldChange(e, "coverImage")}
                  value={selectedCategory.coverImage || ""}
                  className="w-full px-3.5 py-2.5 text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />

                {selectedCategory.coverImage && (
                  <div className="mt-3 rounded-xl overflow-hidden border border-gray-200">
                    <img
                      src={selectedCategory.coverImage}
                      alt="Preview"
                      className="w-full h-40 object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Category Description
                </label>
                <textarea
                  rows={4}
                  placeholder="Write description here..."
                  onChange={(e) => handleFieldChange(e, "description")}
                  value={selectedCategory.description || ""}
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-gray-50/50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-gray-100 bg-gray-50/60 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCloseUpdate}
                className="px-4 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-100 transition-all"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={updateLoading}
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-xl shadow-xs transition-all disabled:opacity-50"
              >
                {updateLoading && (
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                )}
                <span>{updateLoading ? "Saving..." : "Save Changes"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-4 sm:py-6 px-2 sm:px-4">
      {/* Page Title */}
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
          View Categories
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
          Browse, inspect, update, or remove categories from your catalog.
        </p>
      </div>

      {/* Main Loader */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16 space-y-3">
          <div className="h-10 w-10 animate-spin rounded-full border-3 border-blue-600 border-t-transparent" />
          <p className="text-xs font-medium text-gray-500">Loading categories...</p>
        </div>
      )}

      {/* Categories List with Infinite Scroll */}
      {!loading && categories.content.length > 0 ? (
        <InfiniteScroll
          dataLength={categories.content.length}
          next={loadNextPage}
          hasMore={!categories.lastPage}
          loader={
            <div className="py-6 text-center text-xs font-medium text-gray-400">
              Loading more categories...
            </div>
          }
          endMessage={
            <p className="py-6 text-center text-xs font-semibold text-gray-400">
              Yay! You have seen all categories 🎉
            </p>
          }
          className="space-y-4"
        >
          {categories.content.map((category) => (
            <SingleCategoryView
              viewCat={handleView}
              updateCat={handleUpdate}
              deleteCat={deleteCategoryMain}
              category={category}
              key={category.categoryId || category.id}
            />
          ))}
        </InfiniteScroll>
      ) : (
        !loading && (
          <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <p className="text-sm font-semibold text-gray-700">
              No categories found in database
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Add your first category from the Add Category tab.
            </p>
          </div>
        )
      )}

      {/* Modals */}
      {modalView()}
      {modalUpdate()}
    </div>
  );
};

export default ViewCategory;