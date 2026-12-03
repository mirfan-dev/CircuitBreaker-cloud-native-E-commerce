import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FiSearch, FiShoppingBag } from "react-icons/fi";
import { toast } from "react-toastify";
import CategoryView from "../../components/user/CategoryView";
import SingleProductCart from "../../components/user/SingleProduct";
import {
  getAllLiveProduct,
  getProductOfCategories,
  searchProduct,
} from "../../services/product.service";

const Store = () => {
  const { categoryId, categoryTitle } = useParams();
  const [productsData, setProductsData] = useState({
    content: [],
    totalPages: 0,
    number: 0,
  });
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);

  const loadProducts = async (pageNo = 0, query = "") => {
    setLoading(true);
    try {
      let data;
      if (query.trim() !== "") {
        const list = await searchProduct(query.trim());
        const items = Array.isArray(list) ? list : list?.content || [];
        data = {
          content: items,
          totalPages: 1,
          number: 0,
        };
      } else if (categoryId) {
        data = await getProductOfCategories(categoryId, pageNo, 9, "addedDate", "desc");
      } else {
        data = await getAllLiveProduct(pageNo, 9, "addedDate", "desc");
      }
      setProductsData(data || { content: [], totalPages: 0, number: 0 });
      setPage(data?.number || 0);
    } catch (error) {
      console.error("Failed to load store products:", error);
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setKeyword("");
    loadProducts(0, "");
  }, [categoryId]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadProducts(0, keyword);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-3">
          <CategoryView />
        </div>

        <div className="md:col-span-9 space-y-6">
          {/* Header & Search */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full">
                CloudStore Catalog
              </span>
              <h1 className="text-2xl font-extrabold mt-2">
                {categoryTitle ? decodeURIComponent(categoryTitle) : "All Live Products"}
              </h1>
              <p className="text-xs sm:text-sm text-blue-100 mt-1">
                Browse verified products and add items to your cart.
              </p>
            </div>

            <form onSubmit={handleSearch} className="relative w-full sm:w-72">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search products..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-white text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
            </form>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-16">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
            </div>
          ) : !productsData.content || productsData.content.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
              <FiShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm font-semibold text-gray-700">
                No products found
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Try another category or search term.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {productsData.content.map((prod) => (
                <SingleProductCart key={prod.id} product={prod} />
              ))}
            </div>
          )}

          {productsData.totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-gray-200 text-xs">
              <span className="text-gray-500">
                Page {page + 1} of {productsData.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => loadProducts(page - 1, keyword)}
                  className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page + 1 >= productsData.totalPages}
                  onClick={() => loadProducts(page + 1, keyword)}
                  className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Store;
