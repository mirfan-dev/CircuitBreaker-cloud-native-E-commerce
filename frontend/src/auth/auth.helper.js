// Parse JWT payload safely without extra libraries
const parseJwt = (token) => {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

// Save session data upon login
export const doLoginLocalStorage = (data) => {
  const token = data.token || data.accessToken || data.jwtToken;
  const decoded = token ? parseJwt(token) : null;

  const rawRoles =
    data.roles ||
    data.user?.roles ||
    decoded?.roles ||
    decoded?.role ||
    (decoded?.authorities
      ? decoded.authorities.map((a) => (typeof a === "string" ? a : a.authority))
      : []);

  const normalizedData = {
    token,
    user: {
      id: data.customerId || data.id || data.user?.id || decoded?.sub,
      name: data.name || data.user?.name,
      email: data.email || data.user?.email || decoded?.email,
      phone: data.phone || data.user?.phone,
      roles: Array.isArray(rawRoles) ? rawRoles : rawRoles ? [rawRoles] : [],
    },
  };

  localStorage.setItem("userData", JSON.stringify(normalizedData));
};

export const getDataFromLocalStorage = () => {
  try {
    const data = localStorage.getItem("userData");
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

export const getUserFromLocalStorage = () => {
  const data = getDataFromLocalStorage();
  return data?.user || null;
};

export const getTokenFromLocalStorage = () => {
  const data = getDataFromLocalStorage();
  return data?.token || null;
};

export const getLoggedIn = () => {
  const token = getTokenFromLocalStorage();
  if (!token) return false;
  const decoded = parseJwt(token);
  if (decoded?.exp && decoded.exp * 1000 < Date.now()) {
    doLogoutFromLocalStorage();
    return false;
  }
  return true;
};

export const isAdminUser = () => {
  if (!getLoggedIn()) return false;
  const user = getUserFromLocalStorage();
  if (!user || !user.roles) return false;

  return user.roles.some((role) => {
    if (typeof role === "string") {
      return (
        role === "ROLE_ADMIN" ||
        role === "ADMIN" ||
        role.toUpperCase().includes("ADMIN")
      );
    }
    return (
      role?.roleName === "ROLE_ADMIN" ||
      role?.roleName === "ADMIN" ||
      role?.name === "ROLE_ADMIN" ||
      role?.name === "ADMIN"
    );
  });
};

export const doLogoutFromLocalStorage = () => {
  localStorage.removeItem("userData");
  sessionStorage.clear();
};
