import api from './api';

/**
 * Fetch vendor analytics KPIs, sales over time, funnel, top products, low stock
 */
export async function getVendorAnalytics(params = {}) {
  const res = await api.get('/analytics/vendor', { params });
  return res.data?.data;
}

/**
 * Export vendor sales report as a CSV file download
 */
export async function downloadVendorCSV(params = {}) {
  const res = await api.get('/analytics/vendor/export', {
    params,
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `vendor-sales-report-${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/**
 * Fetch admin platform analytics
 */
export async function getAdminAnalytics(params = {}) {
  const res = await api.get('/analytics/admin', { params });
  return res.data?.data;
}

/**
 * Export admin platform sales report as a CSV file download
 */
export async function downloadAdminCSV(params = {}) {
  const res = await api.get('/analytics/admin/export', {
    params,
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `gencart-admin-report-${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/**
 * Admin Management API helpers
 */
export async function getAdminUsers(params = {}) {
  const res = await api.get('/admin/users', { params });
  return { users: res.data?.data || [], meta: res.data?.meta };
}

export async function updateUserStatus(userId, status) {
  const res = await api.patch(`/admin/users/${userId}/status`, { status });
  return res.data?.data;
}

export async function getAdminVendors(params = {}) {
  const res = await api.get('/admin/vendors', { params });
  return { vendors: res.data?.data || [], meta: res.data?.meta };
}

export async function getAdminProducts(params = {}) {
  const res = await api.get('/admin/products', { params });
  return { products: res.data?.data || [], meta: res.data?.meta };
}

export async function updateProductStatus(productId, status) {
  const res = await api.patch(`/admin/products/${productId}/status`, { status });
  return res.data?.data;
}

export async function getAdminOrders(params = {}) {
  const res = await api.get('/admin/orders', { params });
  return { orders: res.data?.data || [], meta: res.data?.meta };
}
