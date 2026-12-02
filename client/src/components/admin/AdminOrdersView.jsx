import React, { useState, useEffect } from 'react';
import { ShoppingBag, Search, Filter, RefreshCw, Eye, ChevronDown, ChevronUp } from 'lucide-react';
import { getAdminOrders } from '../../lib/analyticsApi';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { Skeleton } from '../ui/Skeleton';
import { useToast } from '../../context/ToastContext';

const STATUS_BADGE = {
  placed: 'secondary',
  confirmed: 'brand',
  shipped: 'accent',
  delivered: 'success',
  cancelled: 'danger',
  refunded: 'warning',
};

export function AdminOrdersView() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, pages: 1 });
  const [expandedId, setExpandedId] = useState(null);

  const fetchOrders = async (page = 1) => {
    setLoading(true);
    try {
      const res = await getAdminOrders({
        search: search || undefined,
        status: statusFilter || undefined,
        page,
        limit: 15,
      });
      setOrders(res.orders);
      if (res.meta) setPagination(res.meta);
    } catch (err) {
      toast.error('Failed to load platform orders', 'Admin Error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrders(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <Card className="space-y-4">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-800 pb-4">
        <div>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-blue-500" />
            Marketplace Multi-Vendor Orders
          </CardTitle>
          <p className="text-xs text-surface-400 mt-0.5">
            Platform-wide customer transactions with multi-vendor sub-order breakdown
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="brand">{pagination.total} Orders Recorded</Badge>
          <Button
            size="sm"
            variant="outline"
            onClick={() => fetchOrders(pagination.page)}
            isLoading={loading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Search & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
            <Input
              type="text"
              placeholder="Search by Order # or Customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 text-xs"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-xs text-surface-700 dark:text-surface-200"
          >
            <option value="">All Order Statuses</option>
            <option value="placed">Placed</option>
            <option value="confirmed">Confirmed</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto rounded-xl border border-surface-200 dark:border-surface-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-100 dark:bg-surface-800/80 text-surface-600 dark:text-surface-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-3">Order Number</th>
                <th className="p-3">Date</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Total ($)</th>
                <th className="p-3">Payment</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Details</th>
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
              ) : orders.length > 0 ? (
                orders.map((order) => {
                  const isExpanded = expandedId === order._id;
                  return (
                    <React.Fragment key={order._id}>
                      <tr className="hover:bg-surface-50/50 dark:hover:bg-surface-800/40 transition-colors">
                        <td className="p-3 font-mono font-bold text-surface-900 dark:text-white">
                          {order.orderNumber}
                        </td>
                        <td className="p-3 text-surface-400 text-[11px]">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-3">
                          <div className="font-medium text-surface-900 dark:text-white">
                            {order.customer?.name || order.shippingAddress?.fullName || 'Customer'}
                          </div>
                          <div className="text-[11px] text-surface-400 font-mono">
                            {order.customer?.email || 'N/A'}
                          </div>
                        </td>
                        <td className="p-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          ${order.totalAmount?.toFixed(2)}
                        </td>
                        <td className="p-3">
                          <Badge
                            variant={order.paymentStatus === 'paid' ? 'success' : 'warning'}
                            className="text-[10px] uppercase font-bold"
                          >
                            {order.paymentStatus}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <Badge
                            variant={STATUS_BADGE[order.overallStatus] || 'secondary'}
                            className="capitalize text-[10px]"
                          >
                            {order.overallStatus}
                          </Badge>
                        </td>
                        <td className="p-3 text-right">
                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={() => toggleExpand(order._id)}
                            rightIcon={isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          >
                            {isExpanded ? 'Hide' : `${order.subOrders?.length || 0} sub-orders`}
                          </Button>
                        </td>
                      </tr>

                      {/* Expanded Sub-orders Row */}
                      {isExpanded && (
                        <tr className="bg-surface-50/70 dark:bg-surface-900/60">
                          <td colSpan={7} className="p-4">
                            <div className="space-y-3 pl-4 border-l-2 border-brand-500">
                              <div className="text-xs font-bold text-surface-700 dark:text-surface-300">
                                Sub-Orders Partitioned by Vendor:
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {order.subOrders?.map((sub) => (
                                  <div
                                    key={sub.subOrderId}
                                    className="p-3 rounded-xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 space-y-1.5"
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="font-bold text-xs text-surface-900 dark:text-white">
                                        {sub.storeName}
                                      </span>
                                      <Badge variant={STATUS_BADGE[sub.status] || 'secondary'} className="text-[9px] uppercase">
                                        {sub.status}
                                      </Badge>
                                    </div>
                                    <div className="text-[11px] text-surface-400">
                                      Sub-Order ID: <code className="font-mono text-xs">{sub.subOrderId}</code>
                                    </div>
                                    <div className="text-[11px] text-surface-500">
                                      {sub.items?.map((item) => `${item.quantity}x ${item.title}`).join(', ')}
                                    </div>
                                    <div className="text-xs font-mono font-bold text-right text-emerald-600 dark:text-emerald-400 pt-1">
                                      Subtotal: ${sub.subTotal?.toFixed(2)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-xs text-surface-400">
                    No orders matching active filters.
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
              Page {pagination.page} of {pagination.pages} ({pagination.total} orders)
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                size="xs"
                variant="outline"
                disabled={pagination.page <= 1}
                onClick={() => fetchOrders(pagination.page - 1)}
              >
                Previous
              </Button>
              <Button
                size="xs"
                variant="outline"
                disabled={pagination.page >= pagination.pages}
                onClick={() => fetchOrders(pagination.page + 1)}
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

export default AdminOrdersView;
