import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllProduct, searchProduct } from "../../services/product.service";
import { getProductImageUrl, stripHtml } from "../../services/helper.service";
import { FiSearch, FiShoppingBag, FiShoppingCart } from "react-icons/fi";
import { toast } from "react-toastify";
import CartContext from "../../context/CartContext";

const Home = () => {
  const { addItem } = useContext(CartContext);
  const [productsData, setProductsData] = useState({
    content: [],
    totalPages: 0,
    number: 0,
  });
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);

  const fetchProducts = async (pageNo = 0, query = "") => {
    setLoading(true);
    try {
      let data;
      if (query.trim() !== "") {
        const list = await searchProduct(query.trim());
        const items = Array.isArray(list) ? list : list?.content || [];
        data = { content: items, totalPages: 1, number: 0 };
      } else {
        data = await getAllProduct(pageNo, 9, "addedDate", "desc");
      }
      setProductsData(data || { content: [], totalPages: 0, number: 0 });
      setPage(data?.number || 0);
    } catch (err) {
      console.error("Failed to fetch products:", err);
      toast.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(0);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts(0, keyword);
  };

  return (
    <div className="space-y-6">
      {/* Banner / Store Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full">
            E-Commerce Store
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
            Explore Products
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-md">
            Browse our catalog, check live stock, and discover great prices.
          </p>
        </div>

        {/* Search Input */}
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

      {/* Loading Indicator */}
      {loading && (
        <div className="flex justify-center items-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
        </div>
      )}

      {/* Empty State */}
      {!loading && (!productsData.content || productsData.content.length === 0) && (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
          <FiShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-sm font-semibold text-gray-700">
            No products found
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            Try searching for another keyword.
          </p>
        </div>
      )}

      {/* Products Grid */}
      {!loading && productsData.content?.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {productsData.content.map((prod) => {
            const isInStock = prod.inStock && (prod.stockQuantity ?? 0) > 0;
            const displayPrice = prod.discountPrice ?? prod.price;

            return (
              <div
                key={prod.id}
                className="bg-white rounded-2xl border border-gray-200 shadow-xs hover:shadow-md transition-shadow flex flex-col overflow-hidden"
              >
                {/* Product Image */}
                <Link
                  to={`/store/product/${prod.id}`}
                  className="relative h-48 bg-gray-100 flex items-center justify-center overflow-hidden"
                >
                  <img
                    src={getProductImageUrl(prod.id)}
                    alt={prod.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        "https://placehold.co/400x300?text=Product";
                    }}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                  {prod.category?.title && (
                    <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs text-[10px] font-bold px-2 py-0.5 rounded-full text-gray-700 shadow-xs">
                      {prod.category.title}
                    </span>
                  )}
                  <span
                    className={`absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs ${
                      isInStock
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {isInStock
                      ? `In Stock (${prod.stockQuantity})`
                      : "Out of stock"}
                  </span>
                </Link>

                {/* Product Info */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <Link to={`/store/product/${prod.id}`}>
                      <h3 className="font-bold text-gray-900 text-base line-clamp-1 hover:text-blue-600">
                        {prod.title}
                      </h3>
                    </Link>
                    <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                      {stripHtml(prod.description) ||
                        "No description provided."}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-gray-400 block">Price</span>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-extrabold text-gray-900">
                          ₹{displayPrice}
                        </span>
                        {Number(prod.discountPercentage) > 0 && (
                          <span className="text-xs text-gray-400 line-through">
                            ₹{prod.price}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!isInStock}
                      onClick={() =>
                        addItem(1, prod.id, () =>
                          toast.success(`${prod.title} added to cart!`)
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <FiShoppingCart size={14} /> Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {productsData.totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-gray-100 text-xs">
          <span className="text-gray-500">
            Page {page + 1} of {productsData.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => fetchProducts(page - 1, keyword)}
              className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page + 1 >= productsData.totalPages}
              onClick={() => fetchProducts(page + 1, keyword)}
              className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
