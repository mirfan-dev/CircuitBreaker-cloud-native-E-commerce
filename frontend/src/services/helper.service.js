// Pointing to CircuitBreaker API-Gateway
export const BASE_URL = "http://localhost:9091";

export const USER_PAGE_SIZE = 5;
export const PRODUCT_PAGE_SIZE = 10;
export const ORDER_PAGE_SIZE = 10;
export const ADMIN_ORDER_PAGE_SIZE = 10;
export const ATTENDANCE_PAGE_SIZE = 5;

// Backend banner endpoint: /api/products/{id}/banner
export const getProductImageUrl = (productId) => {
  return `${BASE_URL}/api/products/${productId}/banner`;
};

export const getUserImageUrl = (userId) => {
  return `${BASE_URL}/api/users/image/${userId}`;
};

export const formatDate = (instant) => {
  if (!instant) return "N/A";
  const date = new Date(instant);
  if (isNaN(date.getTime())) return "N/A";
  return date.toLocaleString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};