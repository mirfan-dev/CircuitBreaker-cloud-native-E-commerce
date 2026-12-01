import React from "react";
import profilePic from "../../assets/dp.jpg";

const SingleCategoryView = ({ category, deleteCat, viewCat, updateCat }) => {
  const categoryId = category.categoryId || category.id;

  return (
    <div className="w-full bg-white rounded-2xl border border-gray-200/80 p-4 sm:p-5 shadow-xs hover:shadow-md transition-all">
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
        {/* Cover Image / Thumbnail */}
        <div className="shrink-0 flex items-center justify-center">
          <img
            src={category.coverImage || profilePic}
            onError={(e) => {
              e.currentTarget.src = profilePic;
            }}
            alt={category.title || "Category"}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover shadow-2xs border border-gray-100"
          />
        </div>

        {/* Content Info */}
        <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
          <h3 className="text-base sm:text-lg font-bold text-gray-900 truncate">
            {category.title}
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 leading-relaxed line-clamp-3">
            {category.description || "No description available."}
          </p>
        </div>

        {/* Action Buttons (Row on mobile, stacked column on tablet/desktop) */}
        <div className="w-full sm:w-28 shrink-0 flex flex-row sm:flex-col gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
          {/* View Button */}
          <button
            type="button"
            onClick={() => viewCat(category)}
            className="flex-1 sm:w-full py-2 px-3 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 active:scale-95 rounded-xl transition-all shadow-2xs"
          >
            View
          </button>

          {/* Update Button */}
          <button
            type="button"
            onClick={() => updateCat(category)}
            className="flex-1 sm:w-full py-2 px-3 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 active:scale-95 rounded-xl transition-all shadow-2xs"
          >
            Update
          </button>

          {/* Delete Button */}
          <button
            type="button"
            onClick={() => deleteCat(categoryId)}
            className="flex-1 sm:w-full py-2 px-3 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 active:scale-95 rounded-xl transition-all shadow-2xs"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default SingleCategoryView;