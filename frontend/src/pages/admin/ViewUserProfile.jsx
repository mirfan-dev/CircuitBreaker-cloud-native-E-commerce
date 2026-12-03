import React, { useEffect, useState } from "react";
import { USER_PAGE_SIZE } from "../../services/helper.service";
import { toast } from "react-toastify";
import { FaSearch, FaTimes } from "react-icons/fa";
import { getAllCustomers, searchCustomers } from "../../services/customer.service";
import SingleUserView from "../../components/admin/SingleUserView";

const ViewUserProfile = () => {
  const [user, setUser] = useState(undefined);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const pageSize = USER_PAGE_SIZE || 10;

  useEffect(() => {
    getUser(0, pageSize, "createdAt", "desc");
  }, []);

  const getUser = (
    pageNumber = 0,
    size = pageSize,
    sortBy = "createdAt",
    sortDir = "desc"
  ) => {
    setLoading(true);
    setIsSearching(false);
    getAllCustomers(pageNumber, size, sortBy, sortDir)
      .then((data) => {
        setUser(data);
      })
      .catch((error) => {
        console.error(error);
        toast.error("Error in getting user data");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const updateUserList = (userId) => {
    if (!user?.content) return;
    const newArray = user.content.filter(
      (u) => (u.userId || u.id) !== userId
    );
    setUser({
      ...user,
      content: newArray,
      totalElements: Math.max((user.totalElements || 1) - 1, 0),
    });
  };

  const searchUsers = (e) => {
    if (e) e.preventDefault();
    const trimmed = searchQuery.trim();

    if (!trimmed) {
      toast.warning("Please enter a search term");
      return;
    }

    setLoading(true);
    setIsSearching(true);
    searchCustomers(trimmed)
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.content || [];
        if (list.length === 0) {
          toast.info("No result found");
        }
        setUser({
          content: list,
          totalElements: list.length,
          totalPages: 1,
          number: 0,
          first: true,
          last: true,
        });
      })
      .catch((error) => {
        console.error(error);
        toast.error("Something went wrong while searching");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const resetSearch = () => {
    setSearchQuery("");
    getUser(0, pageSize, "createdAt", "desc");
  };

  const currentPage = user?.number ?? 0;
  const totalPages = user?.totalPages ?? 0;
  const isFirstPage = user?.first ?? currentPage === 0;
  const isLastPage = user?.last ?? currentPage >= totalPages - 1;

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Header & Search Section */}
        <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-lg sm:text-2xl font-bold text-gray-900">
                View Users
              </h2>
              {user?.totalElements !== undefined && (
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                  {user.totalElements} Total
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Search, inspect, and manage registered user accounts.
            </p>
          </div>

          {/* Mobile-Friendly Search Bar */}
          <form
            onSubmit={searchUsers}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto"
          >
            <div className="relative flex-1 sm:w-64">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-9 py-2.5 sm:py-2 text-base sm:text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={resetSearch}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 rounded-full"
                >
                  <FaTimes size={13} />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-xl shadow-xs transition-all"
              >
                <FaSearch size={12} />
                <span>Search</span>
              </button>

              {isSearching && (
                <button
                  type="button"
                  onClick={resetSearch}
                  className="px-4 py-2.5 sm:py-2 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all"
                >
                  Reset
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <div className="h-9 w-9 animate-spin rounded-full border-3 border-blue-600 border-t-transparent" />
            <p className="text-xs font-medium text-gray-500">
              Loading users...
            </p>
          </div>
        )}

        {/* Users Table */}
        {!loading && user?.content?.length > 0 && (
          <>
            {/* Mobile scroll indicator */}
            <div className="px-4 pt-3 pb-1 text-[11px] font-medium text-gray-400 sm:hidden">
              Swipe left/right on the table to view all details →
            </div>

            <div className="overflow-x-auto [-webkit-overflow-scrolling:touch]">
              <table className="min-w-full divide-y divide-gray-200 text-center text-xs sm:text-sm">
                <thead className="bg-gray-50 font-semibold text-gray-600 uppercase text-[11px] tracking-wider">
                  <tr>
                    <th className="px-3.5 py-3.5 whitespace-nowrap">#SN</th>
                    <th className="px-3.5 py-3.5 whitespace-nowrap">Name</th>
                    <th className="px-3.5 py-3.5 whitespace-nowrap">Email</th>
                    <th className="px-3.5 py-3.5 whitespace-nowrap">Gender</th>
                    <th className="px-3.5 py-3.5 whitespace-nowrap">About</th>
                    <th className="px-3.5 py-3.5 whitespace-nowrap">CreatedAt</th>
                    <th className="px-3.5 py-3.5 whitespace-nowrap">UpdatedAt</th>
                    <th className="px-3.5 py-3.5 whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white text-gray-700">
                  {user.content.map((u, index) => (
                    <SingleUserView
                      key={u.userId || u.id || index}
                      index={currentPage * pageSize + index}
                      user={u}
                      updateUserList={updateUserList}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Responsive Pagination */}
            {totalPages > 1 && (
              <div className="px-4 sm:px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs font-medium text-gray-500">
                  Page <span className="font-bold text-gray-800">{currentPage + 1}</span> of{" "}
                  <span className="font-bold text-gray-800">{totalPages}</span>
                </span>

                <div className="flex flex-wrap items-center justify-center gap-1.5 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => getUser(0, pageSize, "createdAt", "desc")}
                    disabled={isFirstPage}
                    className="hidden sm:inline-flex px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    First
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      getUser(currentPage - 1, pageSize, "createdAt", "desc")
                    }
                    disabled={isFirstPage}
                    className="flex-1 sm:flex-none px-4 sm:px-3 py-2 sm:py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous
                  </button>

                  {/* Page numbers (hidden on ultra-small screens to prevent overflow) */}
                  <div className="hidden md:flex items-center gap-1">
                    {[...Array(totalPages)].map((_, item) => (
                      <button
                        type="button"
                        key={item}
                        onClick={() =>
                          getUser(item, pageSize, "createdAt", "desc")
                        }
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                          currentPage === item
                            ? "bg-blue-600 text-white shadow-xs"
                            : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {item + 1}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      getUser(currentPage + 1, pageSize, "createdAt", "desc")
                    }
                    disabled={isLastPage}
                    className="flex-1 sm:flex-none px-4 sm:px-3 py-2 sm:py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      getUser(totalPages - 1, pageSize, "createdAt", "desc")
                    }
                    disabled={isLastPage}
                    className="hidden sm:inline-flex px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Last
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Empty / Not Found State */}
        {!loading && (!user || !user.content || user.content.length === 0) && (
          <div className="py-16 px-4 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mb-3">
              <FaSearch size={18} />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-gray-900">
              No Users Found
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              {isSearching
                ? `No matching results for "${searchQuery}".`
                : "No users are available in the database."}
            </p>
            {isSearching && (
              <button
                type="button"
                onClick={resetSearch}
                className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all"
              >
                Show All Users
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewUserProfile;