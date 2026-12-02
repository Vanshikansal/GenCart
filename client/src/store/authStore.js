import { create } from 'zustand';
import api from '../lib/api';

export const useAuthStore = create((set, get) => {
  // Wire up window hooks for the axios interceptor
  if (typeof window !== 'undefined') {
    window.__gencart_on_token_refreshed = (token, user) => {
      set({ accessToken: token, user, isAuthenticated: true });
    };
    window.__gencart_on_auth_failed = () => {
      set({ user: null, accessToken: null, isAuthenticated: false });
    };
  }

  return {
    user: null,
    accessToken: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,

    clearError: () => set({ error: null }),

    setAccessToken: (token) => {
      window.__gencart_access_token = token;
      set({ accessToken: token });
    },

    login: async (email, password) => {
      set({ error: null });
      try {
        const response = await api.post('/auth/login', { email, password });
        const { user, accessToken } = response.data.data;

        window.__gencart_access_token = accessToken;
        set({
          user,
          accessToken,
          isAuthenticated: true,
          error: null,
        });
        return { success: true, user };
      } catch (err) {
        const message =
          err.response?.data?.message || err.message || 'Login failed. Please check your credentials.';
        set({ error: message });
        return { success: false, error: message };
      }
    },

    registerCustomer: async ({ name, email, password }) => {
      set({ error: null });
      try {
        const response = await api.post('/auth/register', { name, email, password });
        const { user, accessToken } = response.data.data;

        window.__gencart_access_token = accessToken;
        set({
          user,
          accessToken,
          isAuthenticated: true,
          error: null,
        });
        return { success: true, user };
      } catch (err) {
        const message =
          err.response?.data?.message || err.message || 'Registration failed.';
        set({ error: message });
        return { success: false, error: message };
      }
    },

    registerVendor: async ({ name, email, password, storeName, storeDescription }) => {
      set({ error: null });
      try {
        const response = await api.post('/auth/register-vendor', {
          name,
          email,
          password,
          storeName,
          storeDescription,
        });
        const { user, accessToken, pendingApproval } = response.data.data;

        window.__gencart_access_token = accessToken;
        set({
          user,
          accessToken,
          isAuthenticated: true,
          error: null,
        });
        return { success: true, user, pendingApproval };
      } catch (err) {
        const message =
          err.response?.data?.message || err.message || 'Vendor registration failed.';
        set({ error: message });
        return { success: false, error: message };
      }
    },

    logout: async () => {
      try {
        await api.post('/auth/logout');
      } catch (_err) {
        // Silently continue with client-side cleanup
      } finally {
        window.__gencart_access_token = null;
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          error: null,
        });
      }
    },

    checkAuth: async () => {
      set({ isLoading: true });
      try {
        // Attempt session restore using httpOnly refresh token cookie
        const response = await api.post('/auth/refresh-token');
        const { user, accessToken } = response.data.data;

        window.__gencart_access_token = accessToken;
        set({
          user,
          accessToken,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      } catch (_err) {
        // No active session or cookie expired
        window.__gencart_access_token = null;
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    },
  };
});

export default useAuthStore;
