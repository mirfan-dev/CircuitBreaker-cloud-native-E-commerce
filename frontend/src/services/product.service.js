// product related api calls

import { privateAxios } from "./axios.service";


// create product

export const addProduct = (product) => {

    return privateAxios.post(`/api/products`, product)
  .then((response) => response.data);
}

// create product with category
export const createProductInCategory = (product, categoryId) => {
  return privateAxios.post(`/api/categories/${categoryId}/products`, product)
    .then((response) => response.data);
};

// add product image
export const addProductImage = (file, productId) => {
  if (!file) {
    return;
  }

  const data = new FormData();
  data.append("productImage", file);

  return privateAxios
      .post(`/api/products/image/${productId}`, data)
    .then((response) => response.data);
};

// get All Products

export const getAllProduct = (pageNumber=0, pageSize=10, sortBy='addedDate', sortDir='desc') => {

      return privateAxios.get(`/api/products?pageNumber=${pageNumber}&pageSize=${pageSize}&sortBy=${sortBy}&sortDir=${sortDir}`)
    .then((response) => response.data);
}

// delete product

export const deleteProduct = (productId) => {
  return privateAxios.delete(`/api/products/${productId}`)
  .then((response)=> response.data);
}

// update product

export const updateProduct = (product, productId) => {
    return privateAxios.put(`/api/products/${productId}`, product)
  .then((response)=> response.data);
}

// search product

export const searchProduct = (keyword) => {
   
  return privateAxios.get(`/api/products/search/${keyword}`)
  .then((response)=> response.data);
}

//update the category of the product

export const udpateProductCategory = (categoryId, productId) => {
  return privateAxios
    .put(`/api/categories/${categoryId}/products/${productId}`)
    .then((res) => res.data);
};


// get All Live Products

export const getAllLiveProduct = (pageNumber=0, pageSize=10, sortBy='addedDate', sortDir='desc') => {

      return privateAxios.get(`api/products/live?pageNumber=${pageNumber}&pageSize=${pageSize}&sortBy=${sortBy}&sortDir=${sortDir}`)
    .then((response) => response.data);
}

// get single product by id
export const getProductById = async(productId) => {
  let result = await privateAxios.get(`api/products/${productId}`);
  return result.data;
}

// get products of categories

export const getProductOfCategories = async (
  categoryId,
  pageNumber = 0,
  pageSize = 10,
  sortBy = "addedDate",
  sortDir = "desc"
) => {
  let result = await privateAxios.get(
    `/api/categories/${categoryId}/products?pageNumber=${pageNumber}&pageSize=${pageSize}&sortBy=${sortBy}&sortDir=${sortDir}`
  );

  return result.data;
};