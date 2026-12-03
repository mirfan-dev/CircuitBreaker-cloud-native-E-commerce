import { privateAxios, publicAxios } from "./axios.service";

// Create product
export const addProduct = (product) => {
  return privateAxios
    .post("/api/products", product)
    .then((response) => response.data);
};

// Create product with category
export const createProductInCategory = (product, categoryId) => {
  return privateAxios
    .post(`/api/categories/${categoryId}/products`, product)
    .then((response) => response.data);
};

// Upload product image
export const addProductImage = (file, productId) => {
  if (!file || !productId) {
    return Promise.resolve(null);
  }

  const data = new FormData();
  data.append("file", file);

  return privateAxios
    .post(`/api/products/upload-image/${productId}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((response) => response.data);
};

// Get all products
export const getAllProduct = (
  pageNumber = 0,
  pageSize = 10,
  sortBy = "addedDate",
  sortDir = "desc"
) => {
  return publicAxios
    .get(
      `/api/products?pageNumber=${pageNumber}&pageSize=${pageSize}&sortBy=${sortBy}&sortDir=${sortDir}`
    )
    .then((response) => response.data);
};

// Delete product
export const deleteProduct = (productId) => {
  return privateAxios
    .delete(`/api/products/${productId}`)
    .then((response) => response.data);
};

// Update product
export const updateProduct = (product, productId) => {
  return privateAxios
    .put(`/api/products/${productId}`, product)
    .then((response) => response.data);
};

// Search product
export const searchProduct = (keyword) => {
  return publicAxios
    .get(`/api/products/search?keyword=${encodeURIComponent(keyword)}`)
    .then((response) => response.data);
};

// Update the category of the product
export const udpateProductCategory = (categoryId, productId) => {
  return privateAxios
    .put(`/api/categories/${categoryId}/products/${productId}`)
    .then((res) => res.data);
};

// Get all live products
export const getAllLiveProduct = (
  pageNumber = 0,
  pageSize = 10,
  sortBy = "addedDate",
  sortDir = "desc"
) => {
  return publicAxios
    .get(
      `/api/products/live?pageNumber=${pageNumber}&pageSize=${pageSize}&sortBy=${sortBy}&sortDir=${sortDir}`
    )
    .then((response) => response.data);
};

// Get single product by id
export const getProductById = async (productId) => {
  const result = await publicAxios.get(`/api/products/${productId}`);
  return result.data;
};

// Get products of categories
export const getProductOfCategories = async (
  categoryId,
  pageNumber = 0,
  pageSize = 10,
  sortBy = "addedDate",
  sortDir = "desc"
) => {
  const result = await publicAxios.get(
    `/api/categories/${categoryId}/products?pageNumber=${pageNumber}&pageSize=${pageSize}&sortBy=${sortBy}&sortDir=${sortDir}`
  );
  return result.data;
};
