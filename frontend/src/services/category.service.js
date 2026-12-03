// Add category

import { privateAxios } from "./axios.service";

export const addCategory = (categroy) => {

    return privateAxios.post(`/api/categories`, categroy)
  .then((response) => response.data);
}

// get All category

export const getAllCategroy = (currentPage=0) => {
  return privateAxios.get(`/api/categories?pageNumber=${currentPage}`)
  .then((response) => response.data);
}

// delete category

export const deleteCategory = (categoryId) => {
  return privateAxios.delete(`/api/categories/${categoryId}`)
  .then((response)=> response.data);
}

// update category

export const updateCategory = (category) => {
  return privateAxios
    .put(`/api/categories/${category.categoryId}`, category)
    .then((response) => response.data);
};