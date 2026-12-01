import { privateAxios } from "./axios.service";

// 1. getAll order (Pageable)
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

// 2. getorderbyId
export const getOrderById = async (orderId) => {
  const response = await privateAxios.get(`/api/order/${orderId}`);
  return response.data;
};

// 3. updateOrderStatus
export const updateOrderStatus = async (orderId, status) => {
  const response = await privateAxios.patch(
    `/api/order/${orderId}/status?status=${status}`
  );
  return response.data;
};

// 4. getOrdersByCustomerId
export const getOrdersByCustomerId = async (customerId) => {
  const response = await privateAxios.get(`/api/order/customer/${customerId}`);
  return response.data;
};