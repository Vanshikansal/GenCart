import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Package,
  AlertTriangle,
  Download,
  Calendar,
  Layers,
  Sparkles,
  BarChart2,
  PieChart as PieIcon,
  RefreshCw,
  Eye,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { getVendorAnalytics, downloadVendorCSV } from '../../lib/analyticsApi';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Skeleton } from '../ui/Skeleton';
import { useToast } from '../../context/ToastContext';

const STATUS_COLORS = {
  placed: '#3b82f6',
  confirmed: '#8b5cf6',
  shipped: '#06b6d4',
  delivered: '#10b981',
  cancelled: '#ef4444',
  refunded: '#f59e0b',
};

export function VendorAnalyticsView() {
  const toast = useToast();
  const [range, setRange] = useState('30d');
  const [interval, setInterval] = useState('day');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [data, setData] = useState(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await getVendorAnalytics({ range, interval });
      setData(res);
    } catch (err) {
      toast.error('Could not load vendor analytics metrics', 'Analytics Error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [range, interval]);

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      await downloadVendorCSV({ range });
      toast.success('Vendor sales report downloaded as CSV', 'Export Completed');
    } catch (err) {
      toast.error('Failed to export sales CSV report', 'Export Error');
    } finally {
      setExporting(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl w-full" />
          ))}
        </div>
        <Skeleton className="h-80 rounded-2xl w-full" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-72 rounded-2xl w-full" />
          <Skeleton className="h-72 rounded-2xl w-full" />
        </div>
      </div>
    );
  }

  const kpis = data?.kpis || {
    revenue: 0,
    ordersCount: 0,
    unitsSold: 0,
    averageOrderValue: 0,
    conversionRate: 0,
    lowStockCount: 0,
  };

  return (
    <div className="space-y-8">
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-sm">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-brand-500" />
          <span className="text-xs font-semibold text-surface-600 dark:text-surface-300">
            Date Range:
          </span>
          <div className="flex items-center bg-surface-100 dark:bg-surface-800 p-1 rounded-xl">
            {['7d', '30d', '90d', '1y', 'all'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  range === r
                    ? 'bg-white dark:bg-surface-700 text-brand-600 dark:text-brand-300 shadow-sm'
                    : 'text-surface-500 hover:text-surface-800 dark:hover:text-surface-200'
                }`}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center bg-surface-100 dark:bg-surface-800 p-1 rounded-xl">
            {['day', 'week', 'month'].map((iv) => (
              <button
                key={iv}
                type="button"
                onClick={() => setInterval(iv)}
                className={`px-2.5 py-1 rounded-lg text-xs capitalize font-medium transition-all ${
                  interval === iv
                    ? 'bg-white dark:bg-surface-700 text-brand-600 dark:text-brand-300 shadow-sm'
                    : 'text-surface-500 hover:text-surface-800 dark:hover:text-surface-200'
                }`}
              >
                {iv}
              </button>
            ))}
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={fetchAnalytics}
            isLoading={loading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>

          <Button
            size="sm"
            variant="secondary"
            onClick={handleExportCSV}
            isLoading={exporting}
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <Card className="border-brand-500/20 bg-gradient-to-br from-brand-500/5 to-transparent">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-surface-500">
              Total Revenue
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-surface-900 dark:text-white">
              ${kpis.revenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-[11px] text-surface-400 mt-1">Net sales across fulfilled sub-orders</p>
          </CardContent>
        </Card>

        {/* Sub-Orders Count */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-surface-500">
              Store Sub-Orders
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-surface-900 dark:text-white">
              {kpis.ordersCount}
            </div>
            <div className="text-[11px] text-surface-400 mt-1 flex items-center gap-1.5">
              <span>AOV:</span>
              <strong className="text-surface-700 dark:text-surface-300 font-mono">${kpis.averageOrderValue.toFixed(2)}</strong>
            </div>
          </CardContent>
        </Card>

        {/* Units Sold */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-surface-500">
              Units Sold
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-surface-900 dark:text-white">
              {kpis.unitsSold}
            </div>
            <p className="text-[11px] text-surface-400 mt-1">Individual product items dispatched</p>
          </CardContent>
        </Card>

        {/* Conversion Rate */}
        <Card className={kpis.lowStockCount > 0 ? 'border-amber-500/30' : ''}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-surface-500">
              Conversion Rate
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-accent-500/10 text-accent-600 dark:text-accent-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-surface-900 dark:text-white">
              {kpis.conversionRate}%
            </div>
            <div className="text-[11px] text-surface-400 mt-1 flex items-center justify-between">
              <span>View-to-purchase</span>
              {kpis.lowStockCount > 0 && (
                <span className="text-amber-600 dark:text-amber-400 font-bold flex items-center gap-0.5">
                  <AlertTriangle className="w-3 h-3" /> {kpis.lowStockCount} low stock
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sales Over Time Chart */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-brand-500" />
              Sales & Revenue Performance
            </CardTitle>
            <p className="text-xs text-surface-400 mt-0.5">
              Timeseries revenue ($) and orders volume grouped by {interval}
            </p>
          </div>
          <Badge variant="brand">Live Data</Badge>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full pt-4">
            {data?.salesOverTime?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.salesOverTime} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="vendorRevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      border: '1px solid #334155',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(val, name) => [
                      name === 'revenue' ? `$${Number(val).toFixed(2)}` : val,
                      name === 'revenue' ? 'Revenue' : name === 'orders' ? 'Orders' : 'Units Sold',
                    ]}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="revenue"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#vendorRevGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-surface-400">
                No orders recorded within this date range.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Grid: Engagement Funnel & Top Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Engagement Funnel */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent-500" />
              Customer Engagement Funnel
            </CardTitle>
            <p className="text-xs text-surface-400 mt-0.5">
              Conversion flow from catalog views to completed purchases
            </p>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            {data?.funnel?.map((step, idx) => (
              <div key={step.stage} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-surface-700 dark:text-surface-300">{step.stage}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-surface-900 dark:text-white">{step.count}</span>
                    <span className="text-[11px] text-surface-400">({step.percentage}%)</span>
                  </div>
                </div>
                <div className="w-full bg-surface-100 dark:bg-surface-800 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-brand-500 to-accent-500"
                    style={{ width: `${Math.max(5, Math.min(100, step.percentage))}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top Selling Products */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              Top Products by Revenue
            </CardTitle>
            <p className="text-xs text-surface-400 mt-0.5">
              Highest contributing items for your store
            </p>
          </CardHeader>
          <CardContent className="space-y-3 pt-1">
            {data?.topProducts?.length > 0 ? (
              data.topProducts.map((p, i) => (
                <div
                  key={p.productId || i}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-surface-50 dark:bg-surface-800/50 border border-surface-200/60 dark:border-surface-700/60"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-md bg-surface-200 dark:bg-surface-700 font-bold text-xs flex items-center justify-center shrink-0">
                      #{i + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-surface-900 dark:text-white truncate max-w-[200px] sm:max-w-[280px]">
                        {p.title}
                      </div>
                      <div className="text-[11px] text-surface-400">
                        {p.unitsSold} units sold • ${p.price?.toFixed(2)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 font-mono">
                      ${p.revenue.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-surface-400">
                No product sales recorded in this interval.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alerts & Sub-Orders Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Breakdown Pie */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-purple-500" />
              Orders by Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48 w-full">
              {data?.orderStatusBreakdown?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.orderStatusBreakdown}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={3}
                    >
                      {data.orderStatusBreakdown.map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_COLORS[entry.status] || '#64748b'}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderRadius: '8px',
                        border: '1px solid #334155',
                        color: '#fff',
                        fontSize: '11px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-surface-400">
                  No orders yet
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              {data?.orderStatusBreakdown?.map((item) => (
                <div key={item.status} className="flex items-center gap-1.5 text-[11px]">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[item.status] || '#64748b' }}
                  />
                  <span className="capitalize text-surface-600 dark:text-surface-300">
                    {item.status} ({item.count})
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Low Stock Watchlist */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Inventory Restock Alerts
              </CardTitle>
              <p className="text-xs text-surface-400 mt-0.5">
                Active SKUs at or below minimum threshold
              </p>
            </div>
            {data?.lowStockProducts?.length > 0 && (
              <Badge variant="warning">{data.lowStockProducts.length} Needs Attention</Badge>
            )}
          </CardHeader>
          <CardContent>
            {data?.lowStockProducts?.length > 0 ? (
              <div className="divide-y divide-surface-100 dark:divide-surface-800">
                {data.lowStockProducts.map((p) => (
                  <div key={p._id} className="py-2.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-surface-900 dark:text-white truncate">
                        {p.title}
                      </div>
                      <div className="text-[11px] text-surface-400">
                        Threshold: {p.lowStockThreshold || 5} units • Price: ${p.price?.toFixed(2)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${
                        p.stock === 0
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      }`}>
                        {p.stock === 0 ? 'Out of stock' : `${p.stock} units left`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-surface-400">
                All inventory quantities healthy and above threshold.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default VendorAnalyticsView;
