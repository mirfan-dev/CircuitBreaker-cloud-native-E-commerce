import { useContext } from "react";
import { FaEye } from "react-icons/fa";
import { MdDelete } from "react-icons/md";
import { NavLink } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import UserContext from "../../context/user.context";
import { formatDate } from "../../services/helper.service";
import { deleteCustomer } from "../../services/customer.service";

const SingleUserView = ({ index, user, updateUserList }) => {
  const userContext = useContext(UserContext);
  const userId = user?.userId || user?.id;
  const fallbackUserId =
    userContext?.userData?.user?.userId || userContext?.userData?.user?.id;

  const deleteUserLocal = () => {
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
        deleteCustomer(userId)
          .then(() => {
            toast.success("User Deleted Successfully");
            updateUserList(userId);
          })
          .catch((error) => {
            console.error(error);
            toast.error(
              error?.response?.data?.message || "Something went wrong"
            );
          });
      }
    });
  };

  return (
    <tr className="border-b border-gray-100 bg-white text-xs sm:text-sm text-gray-700 transition-colors hover:bg-gray-50/80">
      <td className="px-3.5 py-3 font-semibold text-gray-400 whitespace-nowrap">
        {index + 1}
      </td>

      <td className="px-3.5 py-3">
        <div className="flex flex-col items-center justify-center gap-1.5 min-w-[110px]">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-sm uppercase border border-blue-200">
            {user?.name?.charAt(0) || "U"}
          </div>
          <span className="font-semibold text-gray-900 text-center break-words max-w-[140px]">
            {user?.name || "-"}
          </span>
        </div>
      </td>

      <td className="px-3.5 py-3 text-gray-600 max-w-[190px] truncate">
        {user?.email || "-"}
      </td>

      <td className="px-3.5 py-3 whitespace-nowrap text-gray-600">
        {user?.phone || "-"}
      </td>

      <td className="px-3.5 py-3 whitespace-nowrap">
        <span className="inline-block px-2.5 py-0.5 text-[11px] font-semibold uppercase rounded-full bg-blue-50 text-blue-700">
          {user?.roles || "USER"}
        </span>
      </td>

      <td className="px-3.5 py-3 text-xs text-gray-500 whitespace-nowrap">
        {formatDate(user?.createdAt)}
      </td>

      <td className="px-3.5 py-3 text-xs text-gray-500 whitespace-nowrap">
        {formatDate(user?.updatedAt)}
      </td>

      <td className="px-3.5 py-3 whitespace-nowrap">
        <div className="inline-flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={deleteUserLocal}
            title="Delete User"
            aria-label="Delete User"
            className="p-2 text-rose-600 bg-rose-50 hover:bg-rose-100 hover:text-rose-700 active:scale-95 rounded-xl transition-all shadow-2xs"
          >
            <MdDelete size={17} />
          </button>

          <NavLink
            to={`/users/profile/${userId || fallbackUserId}`}
            title="View User Profile"
            aria-label="View User Profile"
            className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 hover:text-blue-700 active:scale-95 rounded-xl transition-all shadow-2xs"
          >
            <FaEye size={15} />
          </NavLink>
        </div>
      </td>
    </tr>
  );
};

export default SingleUserView;
