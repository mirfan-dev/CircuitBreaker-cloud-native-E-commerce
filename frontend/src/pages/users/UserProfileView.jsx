import React, { useEffect, useState } from "react";
import SingleUserView from "../../components/admin/SingleUserView";
import { USER_PAGE_SIZE } from "../../services/helper.service";
import { toast } from "react-toastify";
import { FaSearch } from "react-icons/fa";
import { getAllCustomers, searchCustomers } from "../../services/customer.service";

const ViewUserProfile = () => {
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUser(0, USER_PAGE_SIZE, "createdAt", "desc");
  }, []);

  const getUser = (
    pageNumber = 0,
    pageSize = USER_PAGE_SIZE,
    sortBy = "createdAt",
    sortDir = "desc"
  ) => {
    setLoading(true);
    getAllCustomers(pageNumber, pageSize, sortBy, sortDir)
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
    setUser((prev) =>
      prev
        ? {
            ...prev,
            content: prev.content.filter((u) => u.userId !== userId),
          }
        : prev
    );
  };

  const searchUsers = (e) => {
    e?.preventDefault();

    if (!searchQuery.trim()) {
      toast.warning("Please enter a search term");
      return;
    }

    setLoading(true);
    searchCustomers(searchQuery.trim())
      .then((data) => {
        if (Array.isArray(data)) {
          if (data.length === 0) {
            toast.info("No result found");
          }
          setUser({
            content: data,
            totalElements: data.length,
            totalPages: data.length > 0 ? 1 : 0,
            number: 0,
            first: true,
            last: true,
          });
        }
      })
      .catch((error) => {
        console.error(error);
        toast.error("Something went wrong");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const resetSearch = () => {
    setSearchQuery("");
    getUser(0, USER_PAGE_SIZE, "createdAt", "desc");
  };

  const totalPages = Math.max(user?.totalPages ?? 0, 0);
  const currentPage = user?.number ?? 0;
  const usersList = user?.content ?? [];

  return (
    <div className="w-full p-4 sm:p-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h5 className="mb-4 text-lg font-semibold text-gray-800">View User</h5>

        {/* Search Bar */}
        <form onSubmit={searchUsers} className="mb-5">
          <label
            htmlFor="user-search"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Search User
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="user-search"
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full border border-gray-300 px-4 py-2 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
        </form>

        {/* Table / Loading / Empty State */}
        {loading ? (
          <div className="py-10 text-center text-sm text-gray-500">
            Loading users...
          </div>
        ) : usersList.length === 0 ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-center text-amber-800">
            <h3 className="text-base font-semibold">User not found</h3>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg border border-gray-200 [&::-webkit-scrollbar]:hidden">
              <table className="w-full border-collapse text-center text-sm text-gray-700">
                <thead className="bg-gray-100 text-xs font-semibold uppercase tracking-wider text-gray-600">
                  <tr className="border-b border-gray-200">
                    <th className="border-r border-gray-200 px-3 py-3">#SN</th>
                    <th className="border-r border-gray-200 px-3 py-3">Name</th>
                    <th className="border-r border-gray-200 px-3 py-3">Email</th>
                    <th className="border-r border-gray-200 px-3 py-3">Gender</th>
                    <th className="border-r border-gray-200 px-3 py-3">About</th>
                    <th className="border-r border-gray-200 px-3 py-3">CreatedAt</th>
                    <th className="border-r border-gray-200 px-3 py-3">UpdatedAt</th>
                    <th className="px-3 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 [&>tr:nth-child(even)]:bg-gray-50">
                  {usersList.map((u, index) => (
                    <SingleUserView
                      key={u.userId}
                      index={index}
                      user={u}
                      updateUserList={updateUserList}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-4 flex justify-end">
                <nav
                  aria-label="User pagination"
                  className="inline-flex items-center -space-x-px rounded-lg shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => getUser(0, USER_PAGE_SIZE, "createdAt", "desc")}
                    disabled={user?.first || currentPage === 0}
                    className="rounded-l-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    &laquo;
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      getUser(currentPage - 1, USER_PAGE_SIZE, "createdAt", "desc")
                    }
                    disabled={currentPage === 0}
                    className="border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    &lsaquo;
                  </button>

                  {Array.from({ length: totalPages }, (_, item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        getUser(item, USER_PAGE_SIZE, "createdAt", "desc")
                      }
                      className={`border px-3 py-1.5 text-sm font-medium transition ${
                        currentPage === item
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
                      getUser(currentPage + 1, USER_PAGE_SIZE, "createdAt", "desc")
                    }
                    disabled={currentPage >= totalPages - 1}
                    className="border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    &rsaquo;
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      getUser(totalPages - 1, USER_PAGE_SIZE, "createdAt", "desc")
                    }
                    disabled={user?.last || currentPage >= totalPages - 1}
                    className="rounded-r-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    &raquo;
                  </button>
                </nav>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ViewUserProfile;