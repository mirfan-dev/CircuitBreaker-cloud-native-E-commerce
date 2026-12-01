
import { privateAxios } from "./axios.service";

// 1. GET ALL CATEGORIES (Pagination + Sorting)
export const getAllCategories = async (
  pageNumber = 0,
  pageSize = 10,
  sortBy = "title",
  sortDir = "desc"
) => {
  const response = await privateAxios.get("/api/categories", {
    params: {
      pageNumber,
      pageSize,
      sortBy,
      sortDir,
    },
  });

  return response.data;
};

// 2. GET CATEGORY BY ID
export const getCategoryById = async (id) => {
  const response = await privateAxios.get(`/api/categories/${id}`);
  return response.data;
};

// 3. CREATE CATEGORY
export const createCategory = async (categoryData) => {
  const response = await privateAxios.post(
    "/api/categories",
    categoryData
  );

  return response.data;
};

// 4. UPDATE CATEGORY
export const updateCategory = async (id, categoryData) => {
  const response = await privateAxios.put(
    `/api/categories/${id}`,
    categoryData
  );

  return response.data;
};

// 5. DELETE CATEGORY
export const deleteCategory = async (id) => {
  const response = await privateAxios.delete(
    `/api/categories/${id}`
  );

  return response.data;
};

// 6. GET PRODUCTS BY CATEGORY (Pagination + Sorting)
export const getProductsOfCategory = async (
  categoryId,
  pageNumber = 0,
  pageSize = 10,
  sortBy = "title",
  sortDir = "asc"
) => {
  const response = await privateAxios.get(
    `/api/categories/${categoryId}/products`,
    {
      params: {
        pageNumber,
        pageSize,
        sortBy,
        sortDir,
      },
    }
  );

  return response.data;
};

// 7. UPDATE CATEGORY OF PRODUCT
export const updateCategoryOfProduct = async (
  categoryId,
  productId
) => {
  const response = await privateAxios.put(
    `/api/categories/${categoryId}/products/${productId}`
  );

  return response.data;
};

// 8. CREATE PRODUCT WITH CATEGORY
// create product with category
export const createProductWithCategory = async (product, categoryId) => {
  const response = await privateAxios.post(
    `/api/categories/${categoryId}/products`,
    product
  );

  return response.data;
};
