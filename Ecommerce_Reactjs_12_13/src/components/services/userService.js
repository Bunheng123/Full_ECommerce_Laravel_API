import { api } from "../api/axios";

export const getUserAPI = async () => {
  return api.get("admin/users");
};

export const getUserByIdAPI = async (id) => {
  return api.get(`admin/users/${id}`);
};

export const createUserAPI = async (userData) => {
  return api.post("admin/users", userData);
};

export const updateUserAPI = async (id, userData) => {
  if (userData instanceof FormData) {
    userData.append("_method", "PUT");
    return api.post(`admin/users/${id}`, userData);
  }
  return api.put(`admin/users/${id}`, userData);
};

export const deleteUserAPI = async (id) => {
  return api.delete(`admin/users/${id}`);
};
