import React, { useState } from 'react';
import {
  ShieldCheck,
  BarChart2,
  Users,
  Store,
  Package,
  ShoppingBag,
  Key,
  Activity,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useAuthStore } from '../store/authStore';
import { useToast } from '../context/ToastContext';
import api from '../lib/api';
import AdminAnalyticsView from '../components/analytics/AdminAnalyticsView';
import AdminUsersView from '../components/admin/AdminUsersView';
import AdminVendorsView from '../components/admin/AdminVendorsView';
import AdminProductsView from '../components/admin/AdminProductsView';
import AdminOrdersView from '../components/admin/AdminOrdersView';

export function AdminDashboard() {
  const { user } = useAuthStore();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('analytics'); // 'analytics' | 'users' | 'vendors' | 'products' | 'orders' | 'rbac'
  const [testingEndpoint, setTestingEndpoint] = useState(null);
  const [rbacTestResults, setRbacTestResults] = useState({});

  const testRbacEndpoint = async (endpointKey, path) => {
    setTestingEndpoint(endpointKey);
    try {
      const response = await api.get(path);
      setRbacTestResults((prev) => ({
        ...prev,
        [endpointKey]: { success: true, message: response.data.message },
      }));
      toast.success(response.data.message, 'RBAC Authorized');
    } catch (err) {
      const message = err.response?.data?.message || err.message;
      setRbacTestResults((prev) => ({
        ...prev,
        [endpointKey]: { success: false, message },
      }));
      toast.error(message, 'RBAC Restricted');
    } finally {
      setTestingEndpoint(null);
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-800 pb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-extrabold text-surface-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-8 h-8 text-rose-500" />
              Platform Administration
            </h1>
            <Badge variant="danger" dot>Root Admin</Badge>
          </div>
          <p className="text-sm text-surface-500">
            Authenticated as: <strong className="text-surface-700 dark:text-surface-300">{user?.name}</strong> ({user?.email})
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="brand" dot>
            System Status: Healthy
          </Badge>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-surface-200 dark:border-surface-800">
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === 'analytics'
              ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
              : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 hover:bg-surface-200'
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          Platform Analytics
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === 'users'
              ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
              : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 hover:bg-surface-200'
          }`}
        >
          <Users className="w-4 h-4" />
          Users Directory
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('vendors')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === 'vendors'
              ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
              : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 hover:bg-surface-200'
          }`}
        >
          <Store className="w-4 h-4" />
          Vendors & Stores
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === 'products'
              ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
              : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 hover:bg-surface-200'
          }`}
        >
          <Package className="w-4 h-4" />
          Catalog Products
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === 'orders'
              ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
              : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 hover:bg-surface-200'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          Platform Orders
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('rbac')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === 'rbac'
              ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
              : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 hover:bg-surface-200'
          }`}
        >
          <Key className="w-4 h-4" />
          Security Diagnostics
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === 'analytics' && <AdminAnalyticsView />}
      {activeTab === 'users' && <AdminUsersView />}
      {activeTab === 'vendors' && <AdminVendorsView />}
      {activeTab === 'products' && <AdminProductsView />}
      {activeTab === 'orders' && <AdminOrdersView />}

      {/* Security Diagnostics Tab */}
      {activeTab === 'rbac' && (
        <Card className="border-rose-500/30">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Key className="w-5 h-5 text-rose-500" />
                  Live RBAC Middleware Security Verification
                </CardTitle>
                <p className="text-xs text-surface-400 mt-1">
                  Test role authorization barriers directly against Express backend routes
                </p>
              </div>
              <Badge variant="brand">JWT + RBAC</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Admin Route */}
              <div className="p-4 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs">/rbac/admin-only</span>
                  <Badge variant="danger" className="text-[10px]">admin</Badge>
                </div>
                <Button
                  size="xs"
                  variant="primary"
                  className="w-full"
                  isLoading={testingEndpoint === 'admin'}
                  onClick={() => testRbacEndpoint('admin', '/rbac/admin-only')}
                >
                  Test Admin Route
                </Button>
                {rbacTestResults.admin && (
                  <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                    {rbacTestResults.admin.message}
                  </div>
                )}
              </div>

              {/* Vendor Route */}
              <div className="p-4 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs">/rbac/vendor-only</span>
                  <Badge variant="brand" className="text-[10px]">vendor, admin</Badge>
                </div>
                <Button
                  size="xs"
                  variant="outline"
                  className="w-full"
                  isLoading={testingEndpoint === 'vendor'}
                  onClick={() => testRbacEndpoint('vendor', '/rbac/vendor-only')}
                >
                  Test Vendor Route
                </Button>
                {rbacTestResults.vendor && (
                  <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                    {rbacTestResults.vendor.message}
                  </div>
                )}
              </div>

              {/* Customer Route */}
              <div className="p-4 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs">/rbac/customer-only</span>
                  <Badge variant="secondary" className="text-[10px]">customer, admin</Badge>
                </div>
                <Button
                  size="xs"
                  variant="outline"
                  className="w-full"
                  isLoading={testingEndpoint === 'customer'}
                  onClick={() => testRbacEndpoint('customer', '/rbac/customer-only')}
                >
                  Test Customer Route
                </Button>
                {rbacTestResults.customer && (
                  <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                    {rbacTestResults.customer.message}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default AdminDashboard;
