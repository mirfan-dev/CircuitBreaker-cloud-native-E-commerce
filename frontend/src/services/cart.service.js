import { privateAxios } from "./axios.service";

// Get cart by user ID
export const getCartByUserId = async (userId) => {
  const result = await privateAxios.get(`/api/cart/${userId}`);
  return result.data;
};

// Add item to cart
export const addItemToCart = async (userId, productId, quantity) => {
  const res = await privateAxios.post(`/api/cart/${userId}`, {
    productId,
    quantity,
  });

  return res.data;
};

// Clear cart
export const clearCart = async (userId) => {
  const result = await privateAxios.delete(`/api/cart/${userId}`);
  return result.data;
};

// Remove item from cart
export const removeItemFromCart = async (userId, itemId) => {
  const result = await privateAxios.delete(
    `/api/cart/${userId}/items/${itemId}`
  );

  return result.data;
};