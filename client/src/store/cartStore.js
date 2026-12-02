import { create } from 'zustand';
import api from '../lib/api';

export const useCartStore = create((set, get) => ({
  cart: null,
  items: [],
  totalAmount: 0,
  itemCount: 0,
  isLoading: false,
  error: null,

  fetchCart: async () => {
    // Only attempt to fetch if user has token
    if (typeof window !== 'undefined' && !window.__gencart_access_token) {
      set({ items: [], totalAmount: 0, itemCount: 0, cart: null });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/cart');
      const cart = response.data.data;
      const items = cart?.items || [];
      const totalAmount = cart?.totalAmount || 0;
      const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);

      set({ cart, items, totalAmount, itemCount, isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to load shopping cart',
      });
    }
  },

  addToCart: async (productId, quantity = 1) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/cart/add', { productId, quantity });
      const cart = response.data.data;
      const items = cart?.items || [];
      const totalAmount = cart?.totalAmount || 0;
      const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);

      set({ cart, items, totalAmount, itemCount, isLoading: false });
      return { success: true, data: cart };
    } catch (error) {
      const message = error.response?.data?.message || 'Could not add item to cart';
      set({ isLoading: false, error: message });
      return { success: false, error: message };
    }
  },

  updateQuantity: async (productId, quantity) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/cart/items/${productId}`, { quantity });
      const cart = response.data.data;
      const items = cart?.items || [];
      const totalAmount = cart?.totalAmount || 0;
      const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);

      set({ cart, items, totalAmount, itemCount, isLoading: false });
      return { success: true, data: cart };
    } catch (error) {
      const message = error.response?.data?.message || 'Could not update quantity';
      set({ isLoading: false, error: message });
      return { success: false, error: message };
    }
  },

  removeFromCart: async (productId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.delete(`/cart/items/${productId}`);
      const cart = response.data.data;
      const items = cart?.items || [];
      const totalAmount = cart?.totalAmount || 0;
      const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);

      set({ cart, items, totalAmount, itemCount, isLoading: false });
      return { success: true, data: cart };
    } catch (error) {
      const message = error.response?.data?.message || 'Could not remove item';
      set({ isLoading: false, error: message });
      return { success: false, error: message };
    }
  },

  clearCart: async () => {
    try {
      await api.delete('/cart/clear');
      set({ cart: null, items: [], totalAmount: 0, itemCount: 0 });
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Could not clear cart';
      return { success: false, error: message };
    }
  },
}));

export default useCartStore;
