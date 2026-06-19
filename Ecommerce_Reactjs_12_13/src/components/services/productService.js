import { api } from "../api/axios";

// Public endpoints
export const getProductsAPI = async () => {
  return api.get("products");
};

export const getProductByIdAPI = async (id) => {
  return api.get(`products/${id}`);
};

// Admin endpoints
export const getAdminProductsAPI = async () => {
  return api.get("admin/products");
};

export const getAdminProductByIdAPI = async (id) => {
  return api.get(`admin/products/${id}`);
};

export const createProductAPI = async (productData) => {
  return api.post("admin/products", productData);
};

export const updateProductAPI = async (id, productData) => {
  if (productData instanceof FormData) {
    productData.append("_method", "PUT");
    return api.post(`admin/products/${id}`, productData);
  }
  return api.put(`admin/products/${id}`, productData);
};

export const deleteProductAPI = async (id) => {
  return api.delete(`admin/products/${id}`);
};

export const deleteProductImageAPI = async (productId, imageId) => {
  return api.delete(`admin/products/${productId}/images/${imageId}`);
};
