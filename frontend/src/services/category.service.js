import { privateAxios, publicAxios } from "./axios.service";

// Add category
export const addCategory = (category) => {
  return privateAxios
    .post("/api/categories", category)
    .then((response) => response.data);
};

// Get all categories
export const getAllCategroy = (
  currentPage = 0,
  pageSize = 10,
  sortBy = "title",
  sortDir = "asc"
) => {
  return publicAxios
    .get(
      `/api/categories?pageNumber=${currentPage}&pageSize=${pageSize}&sortBy=${sortBy}&sortDir=${sortDir}`
    )
    .then((response) => response.data);
};

export const getAllCategories = getAllCategroy;

// Delete category
export const deleteCategory = (categoryId) => {
  return privateAxios
    .delete(`/api/categories/${categoryId}`)
    .then((response) => response.data);
};

// Update category
export const updateCategory = (category) => {
  const categoryId = category.categoryId || category.id;
  return privateAxios
    .put(`/api/categories/${categoryId}`, category)
    .then((response) => response.data);
};
