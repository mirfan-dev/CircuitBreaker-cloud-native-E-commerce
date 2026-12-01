
import { privateAxios } from "./axios.service";

// 1. GET ALL PRODUCTS (Pagination + Sorting)
export const getAllProducts = async (
  page = 0,
  size = 20,
  sortBy = "addedDate",
  sortDir = "asc"
) => {
  const response = await privateAxios.get("/api/products", {
    params: {
      page,
      size,
      sortBy,
      sortDir,
    },
  });

  return response.data;
};

// 2. GET PRODUCT BY ID
export const getProductById = async (id) => {
  const response = await privateAxios.get(`/api/products/${id}`);
  return response.data;
};

// 3. CREATE PRODUCT
export const createProduct = async (productData) => {
  const response = await privateAxios.post(
    "/api/products",
    productData
  );

  return response.data;
};

// 4. UPDATE PRODUCT
export const updateProduct = async (id, productData) => {
  const response = await privateAxios.put(
    `/api/products/${id}`,
    productData
  );

  return response.data;
};

// 5. DELETE PRODUCT
export const deleteProduct = async (id) => {
  const response = await privateAxios.delete(`/api/products/${id}`);
  return response.data;
};

// 6. UPLOAD PRODUCT IMAGE
export const uploadProductImage = async (productId, imageFile) => {
  const formData = new FormData();
  formData.append("file", imageFile);

  const response = await privateAxios.post(
    `/api/products/upload-image/${productId}`,
    formData
  );

  return response.data;
};

// 7. SEARCH PRODUCTS
export const searchProducts = async (
  keyword,
  page = 0,
  size = 20
) => {
  const response = await privateAxios.get("/api/products/search", {
    params: {
      keyword,
      page,
      size,
    },
  });

  return response.data;
};

// 8. FILTER PRODUCTS
export const filterProducts = async ({
  categoryId,
  minPrice,
  maxPrice,
  page = 0,
  size = 20,
} = {}) => {
  const response = await privateAxios.get("/api/products/filter", {
    params: {
      categoryId,
      minPrice,
      maxPrice,
      page,
      size,
    },
  });

  return response.data;
};

// 9. REDUCE PRODUCT STOCK
export const reduceProductStock = async (id, quantity) => {
  const response = await privateAxios.put(
    `/api/products/${id}/reduce-stock`,
    null,
    {
      params: {
        quantity,
      },
    }
  );

  return response.data;
};

// 10. GET ALL LIVE PRODUCTS
export const getAllLiveProducts = async (
  pageNumber = 0,
  pageSize = 10,
  sortBy = "title",
  sortDir = "asc"
) => {
  const response = await privateAxios.get("/api/products/live", {
    params: {
      pageNumber,
      pageSize,
      sortBy,
      sortDir,
    },
  });

  return response.data;
};

// 11. GET PRODUCT BANNER / IMAGE
export const getProductBanner = async (id) => {
  const response = await privateAxios.get(
    `/api/products/${id}/banner`,
    {
      responseType: "blob",
    }
  );

  return response.data;
};
