import { api } from "../api/axios";

/**
 * Place a new order.
 * @param {Object} orderData - The order payload, typically { items: [], total_price: number }
 * @returns {Promise<Object>} - The created order response.
 */
export const placeOrderAPI = async (orderData) => {
  return api.post("user/orders", orderData);
};

/**
 * Fetch all orders for admin view.
 * @returns {Promise<Array>} - List of order objects.
 */
export const getAdminOrdersAPI = async () => {
  return api.get("admin/orders");
};

/**
 * Update the status of an order (admin only).
 * @param {number|string} orderId - ID of the order to update.
 * @param {string} status - New status (e.g., "paid", "shipped").
 * @returns {Promise<Object>} - Updated order object.
 */
export const updateOrderStatusAPI = async (orderId, status) => {
  return api.put(`admin/orders/${orderId}`, { status });
};
