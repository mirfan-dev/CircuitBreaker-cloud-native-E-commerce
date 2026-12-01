import { useContext, useEffect, useState } from "react";
import UserContext from "../../context/user.context";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import UserProfileView from "./UserProfileView";
import { getCustomerById, updateCustomer } from "../../services/customer.service";

const Profile = () => {
  const userContext = useContext(UserContext);
  const { userId } = useParams();

  const [user, setUser] = useState(null);

  // modals state
  const [show, setShow] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  const handleClose = () => setShow(false);

  useEffect(() => {
    getUserDataFromServer();
  }, [userId]);

  const getUserDataFromServer = () => {
    console.log(userContext);

    getCustomerById(userId)
      .then((data) => {
        console.log(data);
        setUser(data);
      })
      .catch((error) => {
        console.log(error);
        setUser(null);
        toast.error("Error in loading user information from server !");
      });
  };

  const updateFieldHandler = (event, property) => {
    setUser({
      ...user,
      [property]: event.target.value,
    });
  };

  // update user data by calling api
  const updateUserData = () => {
    console.log("updating user data");

    if (!user || user.name === undefined || user.name.trim() === "") {
      toast.error("user name required !!");
      return;
    }

    setUpdateLoading(true);

    updateCustomer(user)
      .then((updatedUser) => {
        console.log(updatedUser);
        setUser(updatedUser);
        toast.success("User details updated !!");
        setUpdateLoading(false);
        handleClose();
      })
      .catch((error) => {
        console.log(error);
        toast.error("Not updated !! Error");
        setUpdateLoading(false);
      });
  };

  const updateViewModel = () => {
    return (
      <>
        {show && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
            {/* Modal */}
            <div className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                <h2 className="text-xl font-bold text-gray-700">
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
              <div className="overflow-y-auto p-6">
                <div className="space-y-6">
                  {/* name + email */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1 block text-sm font-semibold text-gray-700">
                        Name
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Name"
                        onChange={(e) => updateFieldHandler(e, "name")}
                        value={user?.name || ""}
                        className="w-full border border-blue-800 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                        value={user?.email || ""}
                        className="w-full border border-blue-800 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* Gender */}
                  <div className="mb-4">
                    <label className="mb-3 block text-sm font-semibold text-gray-700">
                      Select Gender
                    </label>

                    <div className="flex items-center gap-8">
                      {/* Male */}
                      <label className="flex cursor-pointer items-center gap-3">
                        <input
                          type="radio"
                          name="gender"
                          id="gender-male"
                          value="male"
                          checked={user?.gender === "male"}
                          onChange={(event) =>
                            updateFieldHandler(event, "gender")
                          }
                          className="h-5 w-5 cursor-pointer accent-blue-600"
                        />
                        <span className="text-sm text-gray-600">Male</span>
                      </label>

                      {/* Female */}
                      <label className="flex cursor-pointer items-center gap-3">
                        <input
                          type="radio"
                          name="gender"
                          id="gender-female"
                          value="female"
                          checked={user?.gender === "female"}
                          onChange={(event) =>
                            updateFieldHandler(event, "gender")
                          }
                          className="h-5 w-5 cursor-pointer accent-blue-600"
                        />
                        <span className="text-sm text-gray-600">Female</span>
                      </label>
                    </div>
                  </div>

                  {/* about */}
                  <div className="grid grid-cols-1 gap-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      About
                    </label>
                    <textarea
                      rows={5}
                      placeholder="Enter Your Message"
                      value={user?.about || ""}
                      onChange={(event) => updateFieldHandler(event, "about")}
                      className="w-full border border-blue-800 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4 sm:flex-row">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-md border border-gray-300 px-6 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-200"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={updateUserData}
                  disabled={updateLoading}
                  className="flex items-center justify-center gap-2 rounded-md bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {updateLoading && (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  )}

                  {updateLoading ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  };

  // Main component return
  return (
    <div className="container mx-auto px-4 py-8">
      {user ? (
        <div className="mx-auto flex max-w-5xl justify-center">
          {/* User Profile View */}
          <UserProfileView user={user} handleShowModal={() => setShow(true)} />

          {/* Update Profile Modal */}
          {updateViewModel()}
        </div>
      ) : (
        <p className="py-10 text-center text-gray-500">
          Loading user information...
        </p>
      )}
    </div>
  );
};

export default Profile;