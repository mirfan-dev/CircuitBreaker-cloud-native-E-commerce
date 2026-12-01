import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { FiGrid } from "react-icons/fi";
import { getAllCategories } from "../../services/category.service";

const CategoryView = () => {
  const [categories, setCategories] = useState(null);

  useEffect(() => {
    loadCategores(0, 100000);
  }, []);

  const loadCategores = (pageNumber, pageSize) => {
    getAllCategories(pageNumber, pageSize)
      .then((data) => {
        console.log(data);
        setCategories({ ...data });
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const itemClass = ({ isActive }) =>
    `shrink-0 flex flex-row md:flex-row items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all border ${
      isActive
        ? "bg-blue-600 text-white border-blue-600 shadow-xs"
        : "bg-white text-gray-700 border-gray-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 md:border-transparent"
    }`;

  return (
    categories && (
      <aside className="w-full md:sticky md:top-20 rounded-2xl md:border md:border-gray-200 md:bg-white md:p-3 md:shadow-xs">
        <h3 className="hidden md:block px-3 pb-2 mb-2 text-xs font-bold uppercase tracking-wider text-gray-400 border-b border-gray-100">
          Categories
        </h3>

        {/* Horizontal scroll on mobile, vertical list on desktop */}
        <nav className="flex flex-row md:flex-col gap-2 overflow-x-auto pb-2 md:pb-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <NavLink to="/store" end className={itemClass}>
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <FiGrid size={16} />
            </div>
            <span className="whitespace-nowrap md:whitespace-normal">
              All Products
            </span>
          </NavLink>

          {categories?.content?.map((cat) => {
            const catId = cat.categoryId || cat.id;
            const catTitle = cat.title || cat.name;

            return (
              <NavLink
                key={catId}
                to={`/store/${catId}/${encodeURIComponent(catTitle)}`}
                className={itemClass}
              >
                {cat.coverImage ? (
                  <img
                    src={cat.coverImage}
                    alt={catTitle}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    className="w-8 h-8 md:w-10 md:h-10 rounded-full object-cover border border-gray-200 shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center font-bold text-xs uppercase shrink-0">
                    {catTitle?.charAt(0) || "C"}
                  </div>
                )}

                <span className="whitespace-nowrap md:whitespace-normal truncate">
                  {catTitle}
                </span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    )
  );
};

export default CategoryView;