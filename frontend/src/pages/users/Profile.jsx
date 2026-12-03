import { useContext, useEffect, useState } from "react";
import UserContext from "../../context/user.context";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import UserProfileView from "./UserProfileView";
import {
  getCustomerById,
  updateCustomer,
} from "../../services/customer.service";

const Profile = () => {
  const { updateUserProfile } = useContext(UserContext);
  const { userId } = useParams();

  const [user, setUser] = useState(null);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [show, setShow] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  const handleClose = () => setShow(false);

  useEffect(() => {
    if (userId) {
      getUserDataFromServer();
    }
  }, [userId]);

  const getUserDataFromServer = () => {
    setLoading(true);
    getCustomerById(userId)
      .then((data) => {
        setUser(data);
        setFormState({
          name: data?.name || "",
          email: data?.email || "",
          phone: data?.phone || "",
          password: "",
        });
      })
      .catch((error) => {
        console.error(error);
        setUser(null);
        toast.error("Error in loading user information from server!");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const updateFieldHandler = (event, property) => {
    setFormState((prev) => ({
      ...prev,
      [property]: event.target.value,
    }));
  };

  const updateUserData = (event) => {
    event.preventDefault();

    if (!formState.name.trim()) {
      toast.error("User name is required!");
      return;
    }
    if (!formState.email.trim()) {
      toast.error("Email is required!");
      return;
    }
    if (formState.password && formState.password.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }

    setUpdateLoading(true);
    const payload = {
      name: formState.name.trim(),
      email: formState.email.trim(),
      phone: formState.phone.trim(),
      ...(formState.password ? { password: formState.password } : {}),
    };

    updateCustomer(userId, payload)
      .then((updatedUser) => {
        setUser(updatedUser);
        updateUserProfile(updatedUser);
        setFormState((prev) => ({ ...prev, password: "" }));
        toast.success("User details updated!");
        handleClose();
      })
      .catch((error) => {
        console.error(error);
        toast.error(
          error?.response?.data?.message || "Failed to update user details"
        );
      })
      .finally(() => {
        setUpdateLoading(false);
      });
  };

  const updateViewModel = () => (
    <>
      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
          <div className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h2 className="text-xl font-bold text-gray-800">
                Update Information
              </h2>
              <button
                type="button"
                onClick={handleClose}
                className="text-2xl text-gray-500 transition hover:text-red-600"
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={updateUserData} className="overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Name"
                    onChange={(e) => updateFieldHandler(e, "name")}
                    value={formState.name}
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="Enter Email"
                    onChange={(e) => updateFieldHandler(e, "email")}
                    value={formState.email}
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">
                    Phone
                  </label>
                  <input
                    type="tel"
                    placeholder="Enter Phone"
                    onChange={(e) => updateFieldHandler(e, "phone")}
                    value={formState.phone}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">
                    New Password (optional)
                  </label>
                  <input
                    type="password"
                    placeholder="Leave blank to keep current"
                    onChange={(e) => updateFieldHandler(e, "password")}
                    value={formState.password}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-200 pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
                >
                  Close
                </button>

                <button
                  type="submit"
                  disabled={updateLoading}
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {updateLoading && (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  )}
                  {updateLoading ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );

  return (
    <div className="container mx-auto px-4 py-4">
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
        </div>
      ) : user ? (
        <div className="mx-auto flex max-w-5xl justify-center">
          <UserProfileView user={user} handleShowModal={() => setShow(true)} />
          {updateViewModel()}
        </div>
      ) : (
        <p className="py-10 text-center text-gray-500">
          Could not load user information.
        </p>
      )}
    </div>
  );
};

export default Profile;
