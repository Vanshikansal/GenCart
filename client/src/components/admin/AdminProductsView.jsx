import React, { useState, useEffect } from 'react';
import { Package, Search, Filter, RefreshCw, Eye, AlertTriangle } from 'lucide-react';
import { getAdminProducts, updateProductStatus } from '../../lib/analyticsApi';
import api from '../../lib/api';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { Skeleton } from '../ui/Skeleton';
import { useToast } from '../../context/ToastContext';

export function AdminProductsView() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, pages: 1 });
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await api.get('/categories');
        setCategories(res.data?.data || []);
      } catch (_e) {}
    }
    loadCategories();
  }, []);

  const fetchProducts = async (page = 1) => {
    setLoading(true);
    try {
      const res = await getAdminProducts({
        search: search || undefined,
        category: categoryFilter || undefined,
        status: statusFilter || undefined,
        page,
        limit: 15,
      });
      setProducts(res.products);
      if (res.meta) setPagination(res.meta);
    } catch (err) {
      toast.error('Failed to load catalog products', 'Admin Error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, categoryFilter, statusFilter]);

  const handleToggleStatus = async (product) => {
    const newStatus = product.status === 'active' ? 'draft' : 'active';
    setUpdatingId(product._id);
    try {
      await updateProductStatus(product._id, newStatus);
      toast.success(`Product is now ${newStatus}.`, 'Product Updated');
      setProducts((prev) =>
        prev.map((p) => (p._id === product._id ? { ...p, status: newStatus } : p))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status', 'Action Failed');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <Card className="space-y-4">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-800 pb-4">
        <div>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Package className="w-5 h-5 text-brand-500" />
            Platform Product Catalog & Inventory
          </CardTitle>
          <p className="text-xs text-surface-400 mt-0.5">
            Monitor all active, draft, and moderated SKUs across independent vendors
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="brand">{pagination.total} Total Products</Badge>
          <Button
            size="sm"
            variant="outline"
            onClick={() => fetchProducts(pagination.page)}
            isLoading={loading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Search & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
            <Input
              type="text"
              placeholder="Search title, brand, tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 text-xs"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-xs text-surface-700 dark:text-surface-200"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-xs text-surface-700 dark:text-surface-200"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="draft">Draft / Inactive</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-surface-200 dark:border-surface-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-100 dark:bg-surface-800/80 text-surface-600 dark:text-surface-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3">Category</th>
                <th className="p-3">Vendor</th>
                <th className="p-3">Price</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="p-3">
                      <Skeleton className="h-6 w-full rounded-md" />
                    </td>
                  </tr>
                ))
              ) : products.length > 0 ? (
                products.map((p) => (
                  <tr key={p._id} className="hover:bg-surface-50/50 dark:hover:bg-surface-800/40 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=200'}
                          alt={p.title}
                          className="w-8 h-8 rounded-lg object-cover shrink-0 bg-surface-200"
                        />
                        <div className="min-w-0 max-w-[200px] sm:max-w-[280px]">
                          <div className="font-bold text-surface-900 dark:text-white truncate" title={p.title}>
                            {p.title}
                          </div>
                          <div className="text-[10px] text-surface-400 font-medium uppercase tracking-wider">
                            {p.brand}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-surface-600 dark:text-surface-300">
                      {p.category?.name || 'General'}
                    </td>
                    <td className="p-3 text-surface-600 dark:text-surface-300">
                      {p.vendorProfile?.storeName || p.vendor?.name || 'Vendor'}
                    </td>
                    <td className="p-3 font-mono font-bold text-surface-900 dark:text-white">
                      ${p.price?.toFixed(2)}
                    </td>
                    <td className="p-3">
                      <span className={`font-mono text-xs font-bold ${
                        p.stock === 0 ? 'text-rose-500' : p.stock <= 5 ? 'text-amber-500' : 'text-emerald-500'
                      }`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="p-3">
                      <Badge
                        variant={p.status === 'active' ? 'success' : 'secondary'}
                        dot
                        className="capitalize text-[10px]"
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="p-3 text-right">
                      <Button
                        size="xs"
                        variant={p.status === 'active' ? 'danger' : 'outline'}
                        onClick={() => handleToggleStatus(p)}
                        isLoading={updatingId === p._id}
                      >
                        {p.status === 'active' ? 'Deactivate' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-xs text-surface-400">
                    No products found matching active filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between text-xs text-surface-500 pt-2">
            <span>
              Page {pagination.page} of {pagination.pages} ({pagination.total} products)
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                size="xs"
                variant="outline"
                disabled={pagination.page <= 1}
                onClick={() => fetchProducts(pagination.page - 1)}
              >
                Previous
              </Button>
              <Button
                size="xs"
                variant="outline"
                disabled={pagination.page >= pagination.pages}
                onClick={() => fetchProducts(pagination.page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default AdminProductsView;
