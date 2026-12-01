import React, { useEffect, useState } from "react";
import UserContext from "./user.context";
import {
  doLoginLocalStorage,
  doLogoutFromLocalStorage,
  getDataFromLocalStorage,
  getLoggedIn,
  isAdminUser,
} from "../auth/auth.helper";

const UserProvider = ({ children }) => {
  const [isLogin, setIsLogin] = useState(false);
  const [userData, setUserData] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const logged = getLoggedIn();
    setIsLogin(logged);
    setIsAdmin(isAdminUser());
    setUserData(getDataFromLocalStorage());
  }, []);

  const login = (data) => {
    doLoginLocalStorage(data);
    setIsLogin(true);
    setIsAdmin(isAdminUser());
    setUserData(getDataFromLocalStorage());
  };

  const logout = () => {
    doLogoutFromLocalStorage();
    setIsLogin(false);
    setIsAdmin(false);
    setUserData(null);
  };

  const updateUserProfile = (updatedUser) => {
    const current = getDataFromLocalStorage() || {};
    current.user = { ...current.user, ...updatedUser };
    localStorage.setItem("userData", JSON.stringify(current));
    setUserData(current);
  };

  return (
    <UserContext.Provider
      value={{
        isLogin,
        isAdmin,
        userData,
        user: userData?.user,
        login,
        logout,
        updateUserProfile,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;