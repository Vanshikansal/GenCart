import React, { useState, useEffect, useCallback } from 'react';
import {
  Store,
  Package,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Edit2,
  Trash2,
  Search,
  RefreshCw,
  Layers,
  ArrowUpDown,
  Upload,
  X,
  Truck,
  MapPin,
  Check,
  ExternalLink,
  BarChart2,
} from 'lucide-react';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { useToast } from '../context/ToastContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import VendorAnalyticsView from '../components/analytics/VendorAnalyticsView';

export function VendorDashboard() {
  const { user } = useAuthStore();
  const toast = useToast();
  const isPending = user?.status === 'pending';

  // Navigation Tabs
  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory' | 'orders'

  // Inventory State
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [metrics, setMetrics] = useState({ totalProducts: 0, lowStockCount: 0, outOfStockCount: 0 });
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  // Fulfillment / Sub-orders State
  const [subOrders, setSubOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [fulfillmentModalOpen, setFulfillmentModalOpen] = useState(false);
  const [activeSubOrder, setActiveSubOrder] = useState(null);
  const [trackingInput, setTrackingInput] = useState('');
  const [updatingSubOrder, setUpdatingSubOrder] = useState(false);

  // Modal State for Create/Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState({
    title: '',
    brand: '',
    category: '',
    price: '',
    discount: '0',
    stock: '10',
    lowStockThreshold: '5',
    imageUrl: '',
    description: '',
    tags: '',
  });

  // Fetch Categories & Inventory
  const fetchInventory = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.set('status', filterStatus);
      if (searchQuery) params.set('search', searchQuery);

      const [invRes, catRes] = await Promise.all([
        api.get(`/products/vendor/inventory?${params.toString()}`),
        api.get('/categories'),
      ]);

      setProducts(invRes.data.data?.products || []);
      if (invRes.data.data?.metrics) {
        setMetrics(invRes.data.data.metrics);
      }
      setCategories(catRes.data.data || []);
    } catch (err) {
      console.error('Failed to load vendor inventory:', err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, searchQuery]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  // Fetch Vendor Sub-Orders
  const fetchSubOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const url = orderStatusFilter
        ? `/orders/vendor/sub-orders?status=${orderStatusFilter}`
        : '/orders/vendor/sub-orders';
      const res = await api.get(url);
      setSubOrders(res.data.data || []);
    } catch (err) {
      console.error('Failed to load sub-orders:', err);
    } finally {
      setOrdersLoading(false);
    }
  }, [orderStatusFilter]);

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchSubOrders();
    }
  }, [activeTab, fetchSubOrders]);

  const handleOpenFulfillment = (subOrder) => {
    setActiveSubOrder(subOrder);
    setTrackingInput(subOrder.trackingNumber || '');
    setFulfillmentModalOpen(true);
  };

  const handleUpdateSubOrderStatus = async (status, tracking = '') => {
    if (!activeSubOrder) return;
    setUpdatingSubOrder(true);
    try {
      await api.put(
        `/orders/${activeSubOrder.orderId}/sub-orders/${activeSubOrder.subOrderId}/status`,
        {
          status,
          trackingNumber: tracking || trackingInput,
          note: `Fulfillment marked as ${status} by vendor.`,
        }
      );
      toast.success(
        `Sub-order ${activeSubOrder.subOrderId} marked as "${status}".`,
        'Order Updated'
      );
      setFulfillmentModalOpen(false);
      fetchSubOrders();
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to update sub-order status',
        'Update Error'
      );
    } finally {
      setUpdatingSubOrder(false);
    }
  };

  // Open Modal for Create or Edit
  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      title: '',
      brand: '',
      category: categories[0]?._id || '',
      price: '',
      discount: '0',
      stock: '20',
      lowStockThreshold: '5',
      imageUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800',
      description: '',
      tags: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      title: product.title,
      brand: product.brand,
      category: product.category?._id || product.category || categories[0]?._id || '',
      price: product.price.toString(),
      discount: (product.discount || 0).toString(),
      stock: product.stock.toString(),
      lowStockThreshold: (product.lowStockThreshold || 5).toString(),
      imageUrl: product.images?.[0]?.url || '',
      description: product.description,
      tags: (product.tags || []).join(', '),
    });
    setIsModalOpen(true);
  };

  // Submit Product Create or Update
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.price || !formData.category) {
      toast.error('Please fill in title, price, and category.', 'Validation Error');
      return;
    }

    setFormSubmitting(true);
    try {
      const payload = {
        title: formData.title,
        brand: formData.brand || 'Unbranded',
        category: formData.category,
        price: parseFloat(formData.price),
        discount: parseFloat(formData.discount) || 0,
        stock: parseInt(formData.stock, 10) || 0,
        lowStockThreshold: parseInt(formData.lowStockThreshold, 10) || 5,
        description: formData.description || 'High-performance hardware item.',
        images: [{ url: formData.imageUrl || 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800', isPrimary: true }],
        tags: formData.tags ? formData.tags.split(',').map((t) => t.trim()) : [],
      };

      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, payload);
        toast.success(`Updated "${formData.title}" successfully.`, 'Product Saved');
      } else {
        await api.post('/products', payload);
        toast.success(`Created "${formData.title}" in inventory.`, 'Product Created');
      }

      setIsModalOpen(false);
      fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product.', 'Error');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Quick Stock Adjustment
  const handleQuickStock = async (productId, delta) => {
    const product = products.find((p) => p._id === productId);
    if (!product) return;
    const newStock = Math.max(0, product.stock + delta);

    try {
      await api.patch(`/products/${productId}/stock`, { stock: newStock });
      setProducts((prev) =>
        prev.map((p) => (p._id === productId ? { ...p, stock: newStock } : p))
      );
      toast.success(`Stock updated to ${newStock}`, 'Stock Adjusted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update stock');
    }
  };

  // Delete Product
  const handleDeleteProduct = async (productId, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      await api.delete(`/products/${productId}`);
      toast.success(`Deleted "${title}".`, 'Item Removed');
      fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product');
    }
  };

  // Bulk Status Update
  const handleBulkStatus = async (status) => {
    if (selectedIds.length === 0) return;

    try {
      await api.patch('/products/bulk-status', {
        productIds: selectedIds,
        status,
      });
      toast.success(`Updated ${selectedIds.length} products to status: ${status}`, 'Bulk Action');
      setSelectedIds([]);
      fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Bulk status change failed');
    }
  };

  const toggleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(products.map((p) => p._id));
    } else {
      setSelectedIds([]);
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 space-y-8">
      {/* Pending Approval Notice */}
      {isPending && (
        <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
              <Clock className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-amber-900 dark:text-amber-200">
                  Store Application Under Administrative Review
                </h3>
                <Badge variant="warning" dot>Pending Approval</Badge>
              </div>
              <p className="text-xs text-amber-800/90 dark:text-amber-300/80 mt-1 max-w-2xl leading-relaxed">
                Your vendor store application has been submitted and is in the verification queue.
                While pending, you can inspect your inventory overview and dashboard metrics.
                Product catalog creation unlocks automatically once approved by an administrator.
              </p>
            </div>
          </div>
          <Badge variant="warning" className="self-start sm:self-center shrink-0">
            Pending Admin Review
          </Badge>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-800 pb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-black text-surface-900 dark:text-white flex items-center gap-2">
              <Store className="w-8 h-8 text-brand-500" />
              Vendor Operations & Inventory Hub
            </h1>
            <Badge variant={isPending ? 'warning' : 'success'} dot>
              {isPending ? 'Pending Approval' : 'Verified Vendor'}
            </Badge>
          </div>
          <p className="text-sm text-surface-500">
            Manage your product SKUs, adjust inventory stock levels, and monitor low-stock thresholds.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchInventory}
            isLoading={loading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={isPending}
            onClick={openCreateModal}
            leftIcon={<PlusCircle className="w-4 h-4" />}
          >
            Add New Product
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-3 border-b border-surface-200 dark:border-surface-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2.5 rounded-2xl text-sm font-bold flex items-center gap-2.5 transition-all ${
            activeTab === 'inventory'
              ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
              : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white hover:bg-surface-100 dark:hover:bg-surface-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          Inventory Catalog
          <span className="text-xs px-2 py-0.5 rounded-full bg-black/20 dark:bg-white/20">
            {metrics.totalProducts}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2.5 rounded-2xl text-sm font-bold flex items-center gap-2.5 transition-all ${
            activeTab === 'orders'
              ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
              : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white hover:bg-surface-100 dark:hover:bg-surface-800'
          }`}
        >
          <Truck className="w-4 h-4" />
          Orders & Fulfillment
          {subOrders.length > 0 && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-white/25 text-white">
              {subOrders.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2.5 rounded-2xl text-sm font-bold flex items-center gap-2.5 transition-all ${
            activeTab === 'analytics'
              ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
              : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white hover:bg-surface-100 dark:hover:bg-surface-800'
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          Store Analytics
        </button>
      </div>

      {activeTab === 'inventory' ? (
        <>
          {/* Inventory KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-surface-500">Active SKUs</CardTitle>
            <Package className="w-4 h-4 text-brand-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-surface-900 dark:text-white">
              {metrics.totalProducts}
            </div>
            <p className="text-xs text-surface-400 mt-1">Listed products in store</p>
          </CardContent>
        </Card>

        <Card className={metrics.lowStockCount > 0 ? 'border-amber-500/40 bg-amber-500/5' : ''}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-surface-500">Low Stock Alerts</CardTitle>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
              {metrics.lowStockCount}
            </div>
            <p className="text-xs text-surface-400 mt-1">Items at or below restock threshold</p>
          </CardContent>
        </Card>

        <Card className={metrics.outOfStockCount > 0 ? 'border-rose-500/40 bg-rose-500/5' : ''}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-surface-500">Out of Stock</CardTitle>
            <X className="w-4 h-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
              {metrics.outOfStockCount}
            </div>
            <p className="text-xs text-surface-400 mt-1">Units at zero quantity</p>
          </CardContent>
        </Card>
      </div>

      {/* Product Management Table Card */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-800 pb-4">
          <div className="space-y-1">
            <CardTitle>Catalog Inventory Table</CardTitle>
            <CardDescription>
              View, adjust stock quantities inline, edit details, or change publication status.
            </CardDescription>
          </div>

          {/* Search & Status Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
              <input
                type="text"
                placeholder="Filter by title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-surface-900 dark:text-surface-100 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-1.5 text-xs text-surface-900 dark:text-surface-100 font-medium focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </CardHeader>

        {/* Bulk Action Controls */}
        {selectedIds.length > 0 && (
          <div className="px-6 py-2.5 bg-brand-500/10 border-b border-brand-500/20 flex items-center justify-between text-xs">
            <span className="font-semibold text-brand-700 dark:text-brand-300">
              {selectedIds.length} products selected
            </span>
            <div className="flex items-center gap-2">
              <Button size="xs" variant="outline" onClick={() => handleBulkStatus('active')}>
                Set Active
              </Button>
              <Button size="xs" variant="outline" onClick={() => handleBulkStatus('draft')}>
                Set Draft
              </Button>
              <Button size="xs" variant="danger" onClick={() => handleBulkStatus('archived')}>
                Archive Selected
              </Button>
            </div>
          </div>
        )}

        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-surface-200 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-950/40 text-surface-500 uppercase tracking-wider font-semibold">
                <th className="p-4 w-10">
                  <input
                    type="checkbox"
                    onChange={toggleSelectAll}
                    checked={products.length > 0 && selectedIds.length === products.length}
                    className="w-3.5 h-3.5 rounded border-surface-300 text-brand-600 focus:ring-brand-500"
                  />
                </th>
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price / Discount</th>
                <th className="p-4">Stock Level</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100 dark:divide-surface-800/80">
              {products.length > 0 ? (
                products.map((p) => {
                  const img = p.images?.[0]?.url || 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=200';
                  const isSelected = selectedIds.includes(p._id);
                  const isLow = p.stock > 0 && p.stock <= (p.lowStockThreshold || 5);
                  const isOut = p.stock === 0;

                  return (
                    <tr
                      key={p._id}
                      className={`hover:bg-surface-50 dark:hover:bg-surface-800/40 transition-colors ${
                        isSelected ? 'bg-brand-500/5' : ''
                      }`}
                    >
                      <td className="p-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(p._id)}
                          className="w-3.5 h-3.5 rounded border-surface-300 text-brand-600 focus:ring-brand-500"
                        />
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={img}
                            alt=""
                            className="w-12 h-12 rounded-xl object-cover border border-surface-200 dark:border-surface-700 shrink-0"
                          />
                          <div className="space-y-0.5 max-w-xs">
                            <span className="font-bold text-surface-900 dark:text-white line-clamp-1">
                              {p.title}
                            </span>
                            <span className="text-[10px] text-surface-400 font-semibold uppercase">
                              {p.brand}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 text-surface-600 dark:text-surface-300">
                        {p.category?.name || 'Uncategorized'}
                      </td>

                      <td className="p-4">
                        <div className="font-bold text-surface-900 dark:text-white">
                          ${p.finalPrice ? p.finalPrice.toFixed(2) : p.price.toFixed(2)}
                        </div>
                        {p.discount > 0 && (
                          <div className="text-[10px] text-rose-500 font-semibold">
                            -{p.discount}% (${p.price.toFixed(2)})
                          </div>
                        )}
                      </td>

                      {/* Stock Level with Quick +/- Buttons */}
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center border border-surface-200 dark:border-surface-700 rounded-lg overflow-hidden bg-white dark:bg-surface-900">
                            <button
                              type="button"
                              onClick={() => handleQuickStock(p._id, -1)}
                              disabled={p.stock <= 0}
                              className="px-2 py-0.5 text-xs font-bold text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 disabled:opacity-30"
                            >
                              -
                            </button>
                            <span className="px-2 py-0.5 text-xs font-bold font-mono">
                              {p.stock}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuickStock(p._id, 1)}
                              className="px-2 py-0.5 text-xs font-bold text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800"
                            >
                              +
                            </button>
                          </div>

                          {isOut ? (
                            <Badge variant="danger" className="text-[9px]">
                              Out of Stock
                            </Badge>
                          ) : isLow ? (
                            <Badge variant="warning" dot className="text-[9px]">
                              Low
                            </Badge>
                          ) : (
                            <span className="text-[10px] text-emerald-500 font-semibold">OK</span>
                          )}
                        </div>
                      </td>

                      <td className="p-4">
                        <Badge
                          variant={
                            p.status === 'active'
                              ? 'success'
                              : p.status === 'draft'
                              ? 'warning'
                              : 'default'
                          }
                          className="capitalize text-[10px]"
                        >
                          {p.status}
                        </Badge>
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="p-1.5 rounded-lg text-surface-500 hover:text-brand-600 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
                            title="Edit Product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p._id, p.title)}
                            className="p-1.5 rounded-lg text-surface-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-surface-400">
                    No products found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </>
  ) : activeTab === 'orders' ? (
    /* Orders & Fulfillment View */
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-800 pb-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-brand-500" />
              Vendor Sub-Orders Fulfillment Queue
            </CardTitle>
            <CardDescription>
              Orders partitioned to your store. Update fulfillment status and provide carrier tracking codes.
            </CardDescription>
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {[
              { label: 'All', value: '' },
              { label: 'Placed', value: 'placed' },
              { label: 'Confirmed', value: 'confirmed' },
              { label: 'Shipped', value: 'shipped' },
              { label: 'Delivered', value: 'delivered' },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setOrderStatusFilter(tab.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  orderStatusFilter === tab.value
                    ? 'bg-brand-500 text-white shadow-sm'
                    : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-surface-200 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-800/30 text-surface-500">
                <th className="p-4">Sub-Order Reference</th>
                <th className="p-4">Customer & Destination</th>
                <th className="p-4">Items Ordered</th>
                <th className="p-4">Subtotal</th>
                <th className="p-4">Fulfillment Status</th>
                <th className="p-4">Tracking Code</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
              {ordersLoading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-surface-400">
                    Loading fulfillment queue...
                  </td>
                </tr>
              ) : subOrders.length > 0 ? (
                subOrders.map((so) => (
                  <tr
                    key={so.subOrderId}
                    className="hover:bg-surface-50/80 dark:hover:bg-surface-800/40 transition-colors"
                  >
                    <td className="p-4">
                      <div className="font-mono font-bold text-surface-900 dark:text-white">
                        {so.subOrderId}
                      </div>
                      <div className="text-[11px] text-surface-400">
                        Master: {so.orderNumber}
                      </div>
                      <div className="text-[10px] text-surface-400">
                        {new Date(so.createdAt).toLocaleDateString()}
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="font-bold text-surface-900 dark:text-white">
                        {so.customer?.name}
                      </div>
                      <div className="text-[11px] text-surface-500">
                        {so.shippingAddress?.city}, {so.shippingAddress?.state} {so.shippingAddress?.postalCode}
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="space-y-1">
                        {so.items?.map((item, idx) => (
                          <div key={idx} className="text-surface-700 dark:text-surface-300">
                            <strong>{item.quantity}x</strong> {item.title} (${item.price?.toFixed(2)})
                          </div>
                        ))}
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="font-black text-sm text-surface-900 dark:text-white">
                        ${so.subTotal?.toFixed(2)}
                      </div>
                      <Badge
                        variant={so.paymentStatus === 'paid' ? 'success' : 'default'}
                        className="text-[9px] uppercase"
                      >
                        {so.paymentStatus}
                      </Badge>
                    </td>

                    <td className="p-4">
                      <Badge
                        variant={
                          so.status === 'delivered'
                            ? 'success'
                            : so.status === 'shipped'
                            ? 'brand'
                            : so.status === 'confirmed'
                            ? 'accent'
                            : 'default'
                        }
                        className="capitalize text-[10px]"
                      >
                        {so.status}
                      </Badge>
                    </td>

                    <td className="p-4">
                      {so.trackingNumber ? (
                        <span className="font-mono text-xs text-brand-600 dark:text-brand-400 font-semibold">
                          {so.trackingNumber}
                        </span>
                      ) : (
                        <span className="text-surface-400 text-xs italic">Unassigned</span>
                      )}
                    </td>

                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {so.status === 'placed' && (
                          <Button
                            size="xs"
                            variant="primary"
                            onClick={() => {
                              setActiveSubOrder(so);
                              handleUpdateSubOrderStatus('confirmed');
                            }}
                          >
                            Confirm
                          </Button>
                        )}
                        {so.status === 'confirmed' && (
                          <Button
                            size="xs"
                            variant="primary"
                            onClick={() => handleOpenFulfillment(so)}
                            leftIcon={<Truck className="w-3 h-3" />}
                          >
                            Dispatch
                          </Button>
                        )}
                        {so.status === 'shipped' && (
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              setActiveSubOrder(so);
                              handleUpdateSubOrderStatus('delivered');
                            }}
                            leftIcon={<Check className="w-3 h-3 text-emerald-500" />}
                          >
                            Mark Delivered
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-surface-400">
                    No sub-orders found in fulfillment queue.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  ) : (
    <VendorAnalyticsView />
  )}

  {/* Fulfillment Tracking Modal */}
  <Modal
    isOpen={fulfillmentModalOpen}
    onClose={() => setFulfillmentModalOpen(false)}
    title="Dispatch Sub-Order & Add Tracking"
    description="Provide carrier consignment tracking code for customer delivery tracking"
  >
    {activeSubOrder && (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleUpdateSubOrderStatus('shipped', trackingInput);
        }}
        className="space-y-4 pt-2"
      >
        <div className="p-3 rounded-xl bg-surface-50 dark:bg-surface-800/40 border border-surface-200 dark:border-surface-700 text-xs space-y-1">
          <div>
            Sub-Order: <strong>{activeSubOrder.subOrderId}</strong> ({activeSubOrder.orderNumber})
          </div>
          <div>
            Customer: <strong>{activeSubOrder.customer?.name}</strong> ({activeSubOrder.shippingAddress?.city}, {activeSubOrder.shippingAddress?.state})
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
            Carrier Consignment / Tracking Code *
          </label>
          <input
            type="text"
            required
            value={trackingInput}
            onChange={(e) => setTrackingInput(e.target.value)}
            className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm font-mono text-surface-900 dark:text-white"
            placeholder="e.g. TRACK-FEDEX-998877"
          />
        </div>

        <div className="flex justify-end gap-2 pt-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setFulfillmentModalOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={updatingSubOrder}
            leftIcon={<Truck className="w-4 h-4" />}
          >
            Confirm Dispatch
          </Button>
        </div>
      </form>
    )}
  </Modal>

  {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Product Details' : 'Add New Inventory Product'}
        description="Provide specifications, pricing, inventory stock, and media image"
        maxWidth="max-w-2xl"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={formSubmitting}
              onClick={handleSaveProduct}
            >
              {editingProduct ? 'Save Changes' : 'Create Product'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          <Input
            label="Product Title"
            placeholder="e.g. Sony WH-1000XM5 Wireless Headphones"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Brand Name"
              placeholder="e.g. Sony, Apple, Asus"
              value={formData.brand}
              onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
              required
            />

            <div className="w-full flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-surface-600 dark:text-surface-300">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full bg-white dark:bg-surface-900 border border-surface-300 dark:border-surface-800 rounded-xl px-4 py-2.5 text-sm text-surface-900 dark:text-surface-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Input
              label="Retail Price ($)"
              type="number"
              step="0.01"
              min="0"
              placeholder="199.99"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              required
            />
            <Input
              label="Discount (%)"
              type="number"
              min="0"
              max="100"
              placeholder="0"
              value={formData.discount}
              onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
            />
            <Input
              label="Stock Qty"
              type="number"
              min="0"
              placeholder="25"
              value={formData.stock}
              onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
              required
            />
            <Input
              label="Low Alert Limit"
              type="number"
              min="0"
              placeholder="5"
              value={formData.lowStockThreshold}
              onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
            />
          </div>

          <Input
            label="Primary Image URL"
            placeholder="https://images.unsplash.com/..."
            value={formData.imageUrl}
            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
            helperText="Direct image URL or upload via media pipeline"
          />

          <div className="w-full flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-surface-600 dark:text-surface-300">
              Product Description
            </label>
            <textarea
              rows={3}
              placeholder="Describe technical capabilities, materials, and benefits..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-white dark:bg-surface-900 border border-surface-300 dark:border-surface-800 rounded-xl p-3 text-sm text-surface-900 dark:text-surface-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <Input
            label="Tags (Comma separated)"
            placeholder="wireless, anc, studio, audio"
            value={formData.tags}
            onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
          />
        </form>
      </Modal>
    </div>
  );
}

export default VendorDashboard;
