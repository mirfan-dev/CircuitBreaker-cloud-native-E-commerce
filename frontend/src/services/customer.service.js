
import { publicAxios, privateAxios } from "./axios.service";

// LOGIN CUSTOMER
export const loginCustomer = async (loginData) => {
  const response = await publicAxios.post("/api/users/login", loginData);
  return response.data;
};

// REGISTER CUSTOMER
export const registerCustomer = async (formData) => {
  const response = await publicAxios.post("/api/users/register", formData);
  return response.data;
};

// GET ALL CUSTOMERS
export const getAllCustomers = async (
  pageNumber = 0,
  pageSize = 10,
  sortBy = "createdAt",
  sortDir = "desc"
) => {
  const response = await privateAxios.get("/api/users/all", {
    params: { pageNumber, pageSize, sortBy, sortDir },
  });

  return response.data;
};

// GET CUSTOMER BY ID
export const getCustomerById = async (id) => {
  const response = await privateAxios.get(`/api/users/${id}`);
  return response.data;
};

// SEARCH CUSTOMERS
export const searchCustomers = async (keywords) => {
  const response = await privateAxios.get(
    `/api/users/search/${encodeURIComponent(keywords)}`
  );
  return response.data;
};

// UPDATE CUSTOMER
export const updateCustomer = async (id, customerData) => {
  const response = await privateAxios.put(`/api/users/${id}`, customerData);
  return response.data;
};

// DELETE CUSTOMER
export const deleteCustomer = async (id) => {
  const response = await privateAxios.delete(`/api/users/${id}`);
  return response.data;
};
