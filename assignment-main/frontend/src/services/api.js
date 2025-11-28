/**
 * API service for backend communication
 */

import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Products API
export const getProducts = async () => {
  const response = await api.get('/products');
  return response.data;
};

export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};

// Cart API
export const getCart = async (userId) => {
  const response = await api.get(`/cart/${userId}`);
  return response.data;
};

export const addToCart = async (userId, productId, quantity = 1) => {
  const response = await api.post('/cart/add', { userId, productId, quantity });
  return response.data;
};

export const updateCartItem = async (userId, productId, quantity) => {
  const response = await api.put('/cart/update', { userId, productId, quantity });
  return response.data;
};

export const removeFromCart = async (userId, productId) => {
  const response = await api.delete('/cart/remove', { data: { userId, productId } });
  return response.data;
};

// Checkout API
export const checkout = async (userId, discountCode = null) => {
  const response = await api.post('/checkout', { userId, discountCode });
  return response.data;
};

// Admin API
export const getAdminStats = async () => {
  const response = await api.get('/admin/stats');
  return response.data;
};

export const generateDiscountCode = async () => {
  const response = await api.post('/admin/generate-code');
  return response.data;
};

export default api;
