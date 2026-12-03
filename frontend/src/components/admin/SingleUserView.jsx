import { useContext } from "react";
import { FaEye } from "react-icons/fa";
import { MdDelete } from "react-icons/md";
import { NavLink } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import profilePic from "../../assets/dp.jpg";
import UserContext from "../../context/user.context";
import { formatDate, getUserImageUrl } from "../../services/helper.service";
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
          .then((data) => {
            console.log("Delete response:", data);
            toast.success("User Deleted Successfully");
            updateUserList(userId);
          })
          .catch((error) => {
            console.error(error);
            toast.error("Something went wrong");
          });
      }
    });
  };

  return (
    <tr className="border-b border-gray-100 bg-white text-xs sm:text-sm text-gray-700 transition-colors hover:bg-gray-50/80">
      {/* 1. #SN */}
      <td className="px-3.5 py-3 font-semibold text-gray-400 whitespace-nowrap">
        {index + 1}
      </td>

      {/* 2. Avatar + Name */}
      <td className="px-3.5 py-3">
        <div className="flex flex-col items-center justify-center gap-1.5 min-w-[110px]">
          <img
            src={user?.imageName ? getUserImageUrl(userId) : profilePic}
            onError={(e) => {
              e.currentTarget.src = profilePic;
            }}
            alt={user?.name || "User"}
            className="h-11 w-11 sm:h-12 sm:w-12 rounded-full object-cover border border-gray-200 shadow-2xs"
          />
          <span className="font-semibold text-gray-900 text-center break-words max-w-[140px]">
            {user?.name || "-"}
          </span>
        </div>
      </td>

      {/* 3. Email */}
      <td className="px-3.5 py-3 text-gray-600 max-w-[190px] truncate">
        {user?.email || "-"}
      </td>

      {/* 4. Gender */}
      <td className="px-3.5 py-3 whitespace-nowrap">
        <span className="inline-block px-2.5 py-0.5 text-[11px] font-semibold capitalize rounded-full bg-gray-100 text-gray-700">
          {user?.gender || "-"}
        </span>
      </td>

      {/* 5. About */}
      <td className="px-3.5 py-3 text-gray-600 max-w-[200px]">
        <p className="line-clamp-2 text-xs leading-relaxed">
          {user?.about || "-"}
        </p>
      </td>

      {/* 6. CreatedAt */}
      <td className="px-3.5 py-3 text-xs text-gray-500 whitespace-nowrap">
        {formatDate(user?.createdAt)}
      </td>

      {/* 7. UpdatedAt */}
      <td className="px-3.5 py-3 text-xs text-gray-500 whitespace-nowrap">
        {formatDate(user?.updatedAt)}
      </td>

      {/* 8. Action */}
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