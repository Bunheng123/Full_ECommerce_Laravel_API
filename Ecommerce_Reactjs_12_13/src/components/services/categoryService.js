import { api } from "../api/axios";

// Public endpoints
export const getCategoriesAPI = async () => {
  return api.get("categories");
};

// Admin endpoints
export const getAdminCategoriesAPI = async () => {
  return api.get("admin/categories");
};

export const getCategoryByIdAPI = async (id) => {
  return api.get(`admin/categories/${id}`);
};

export const createCategoryAPI = async (categoryData) => {
  return api.post("admin/categories", categoryData);
};

export const updateCategoryAPI = async (id, categoryData) => {
  return api.put(`admin/categories/${id}`, categoryData);
};

export const deleteCategoryAPI = async (id) => {
  return api.delete(`admin/categories/${id}`);
};
