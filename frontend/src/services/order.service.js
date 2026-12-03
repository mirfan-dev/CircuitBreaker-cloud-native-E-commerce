import { privateAxios } from "./axios.service";

// 0. Place order
export const placeOrder = async (orderData) => {
  const response = await privateAxios.post("/api/order", orderData);
  return response.data;
};

export const addOrder = placeOrder;

// 1. Get all orders (Pageable - Admin)
export const getAllOrders = async (
  pageNumber = 0,
  pageSize = 10,
  sortBy = "orderDate",
  sortDir = "desc"
) => {
  const response = await privateAxios.get(
    `/api/order/all?pageNumber=${pageNumber}&pageSize=${pageSize}&sortBy=${sortBy}&sortDir=${sortDir}`
  );
  return response.data;
};

// 2. Get order by Id
export const getOrderById = async (orderId) => {
  const response = await privateAxios.get(`/api/order/${orderId}`);
  return response.data;
};

// 3. Update order status
export const updateOrderStatus = async (orderId, status) => {
  const response = await privateAxios.patch(
    `/api/order/${orderId}/status?status=${encodeURIComponent(status)}`
  );
  return response.data;
};

// 4. Get orders by customer Id
export const getOrdersByCustomerId = async (customerId) => {
  const response = await privateAxios.get(`/api/order/customer/${customerId}`);
  return response.data;
};
