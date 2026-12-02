import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Users,
  Store,
  Package,
  Calendar,
  Download,
  RefreshCw,
  Activity,
  Layers,
  Star,
  CheckCircle2,
  Clock,
  ArrowUpRight,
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
import { getAdminAnalytics, downloadAdminCSV } from '../../lib/analyticsApi';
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
  partially_shipped: '#6366f1',
};

const CATEGORY_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

export function AdminAnalyticsView() {
  const toast = useToast();
  const [range, setRange] = useState('30d');
  const [interval, setInterval] = useState('day');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [data, setData] = useState(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await getAdminAnalytics({ range, interval });
      setData(res);
    } catch (err) {
      toast.error('Could not load platform analytics metrics', 'Analytics Error');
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
      await downloadAdminCSV({ range });
      toast.success('Admin platform report downloaded as CSV', 'Export Completed');
    } catch (err) {
      toast.error('Failed to export platform CSV report', 'Export Error');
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
    platformGMV: 0,
    totalOrders: 0,
    completedOrders: 0,
    averageOrderValue: 0,
    activeUsersCount: 0,
    activeCustomersCount: 0,
    activeVendorsCount: 0,
    totalProductsCount: 0,
  };

  return (
    <div className="space-y-8">
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-sm">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-brand-500" />
          <span className="text-xs font-semibold text-surface-600 dark:text-surface-300">
            Window:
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
            Export Platform CSV
          </Button>
        </div>
      </div>

      {/* High Level Platform KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Platform GMV */}
        <Card className="border-brand-500/20 bg-gradient-to-br from-brand-500/5 to-transparent">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-surface-500">
              Platform GMV
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-surface-900 dark:text-white">
              ${kpis.platformGMV.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-[11px] text-surface-400 mt-1">Total gross transaction volume</p>
          </CardContent>
        </Card>

        {/* Total Orders & AOV */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-surface-500">
              Total Orders
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-surface-900 dark:text-white">
              {kpis.totalOrders}
            </div>
            <div className="text-[11px] text-surface-400 mt-1 flex items-center gap-1.5">
              <span>Avg Order:</span>
              <strong className="text-surface-700 dark:text-surface-300 font-mono">${kpis.averageOrderValue.toFixed(2)}</strong>
            </div>
          </CardContent>
        </Card>

        {/* Active Users */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-surface-500">
              Registered Accounts
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-surface-900 dark:text-white">
              {kpis.activeUsersCount}
            </div>
            <p className="text-[11px] text-surface-400 mt-1">
              {kpis.activeCustomersCount} customers • {kpis.activeVendorsCount} vendors
            </p>
          </CardContent>
        </Card>

        {/* Active Catalog SKUs */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-surface-500">
              Catalog Products
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-surface-900 dark:text-white">
              {kpis.totalProductsCount}
            </div>
            <p className="text-[11px] text-surface-400 mt-1">Active verified products listed</p>
          </CardContent>
        </Card>
      </div>

      {/* GMV Over Time Timeseries Chart */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-500" />
              Platform Gross Merchandise Value (GMV) Trend
            </CardTitle>
            <p className="text-xs text-surface-400 mt-0.5">
              Cumulative marketplace transaction volume grouped by {interval}
            </p>
          </div>
          <Badge variant="brand">Real-Time Aggregations</Badge>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full pt-4">
            {data?.gmvOverTime?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.gmvOverTime} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="adminGmvGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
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
                      name === 'gmv' ? `$${Number(val).toFixed(2)}` : val,
                      name === 'gmv' ? 'Platform GMV' : 'Orders Count',
                    ]}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="gmv"
                    name="gmv"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#adminGmvGrad)"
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

      {/* Grid: Orders by Status & Top Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders by Status Donut */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <PieChart className="w-4 h-4 text-purple-500" />
              Order Pipeline by Status
            </CardTitle>
            <p className="text-xs text-surface-400 mt-0.5">
              Distribution of all platform orders by lifecycle stage
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-56 w-full">
              {data?.ordersByStatus?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.ordersByStatus}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {data.ordersByStatus.map((entry) => (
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
                      formatter={(val, name, props) => [
                        `${val} orders ($${props.payload.gmv?.toFixed(2) || '0.00'})`,
                        name,
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-surface-400">
                  No orders recorded
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {data?.ordersByStatus?.map((item) => (
                <div key={item.status} className="flex items-center gap-1.5 text-xs">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[item.status] || '#64748b' }}
                  />
                  <span className="capitalize text-surface-600 dark:text-surface-300">
                    {item.status}: <strong>{item.count}</strong>
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Categories by GMV */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-500" />
              Category GMV Breakdown
            </CardTitle>
            <p className="text-xs text-surface-400 mt-0.5">
              Top revenue-generating categories across all vendor catalogs
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-56 w-full">
              {data?.topCategories?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.topCategories} layout="vertical" margin={{ left: 20, right: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis type="number" tickFormatter={(v) => `$${v}`} fontSize={10} stroke="#94a3b8" />
                    <YAxis type="category" dataKey="categoryName" fontSize={11} stroke="#94a3b8" width={90} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderRadius: '8px',
                        border: '1px solid #334155',
                        color: '#fff',
                        fontSize: '11px',
                      }}
                      formatter={(val, name) => [
                        name === 'gmv' ? `$${Number(val).toFixed(2)}` : val,
                        name === 'gmv' ? 'Category GMV' : 'Units Sold',
                      ]}
                    />
                    <Bar dataKey="gmv" fill="#10b981" radius={[0, 6, 6, 0]}>
                      {data.topCategories.map((_, i) => (
                        <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-surface-400">
                  No category orders yet
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Grid: Top Vendors and User Growth */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Vendors by Revenue */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Store className="w-4 h-4 text-brand-500" />
              Top Vendors by Volume
            </CardTitle>
            <p className="text-xs text-surface-400 mt-0.5">
              Marketplace storefronts ranked by gross sales
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {data?.topVendors?.length > 0 ? (
              data.topVendors.map((v, i) => (
                <div
                  key={v.vendorId || i}
                  className="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-800/50 border border-surface-200/60 dark:border-surface-700/60"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-md bg-surface-200 dark:bg-surface-700 font-bold text-xs flex items-center justify-center shrink-0">
                      #{i + 1}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-surface-900 dark:text-white">
                        {v.storeName}
                      </div>
                      <div className="text-[11px] text-surface-400">
                        {v.ordersCount} completed sub-orders
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-brand-600 dark:text-brand-400 font-mono">
                      ${v.gmv.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-surface-400">
                No vendor orders recorded in this range.
              </div>
            )}
          </CardContent>
        </Card>

        {/* User Growth Over Time */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-500" />
              User Registration Velocity
            </CardTitle>
            <p className="text-xs text-surface-400 mt-0.5">
              New customer and vendor accounts onboarding over time
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-56 w-full">
              {data?.userGrowth?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.userGrowth} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="date" fontSize={11} stroke="#94a3b8" />
                    <YAxis fontSize={11} stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderRadius: '8px',
                        border: '1px solid #334155',
                        color: '#fff',
                        fontSize: '11px',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="newCustomers" name="New Customers" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="newVendors" name="New Vendors" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-surface-400">
                  No new registrations in this interval
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Platform Activity Feed */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Activity className="w-4 h-4 text-brand-500" />
            Recent Platform Activity
          </CardTitle>
          <p className="text-xs text-surface-400 mt-0.5">
            Live stream of platform orders, verified reviews, and merchant profiles
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Orders Feed */}
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-surface-500 flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5" /> Latest Orders
              </span>
              <div className="space-y-2">
                {data?.recentActivity?.orders?.map((ord) => (
                  <div key={ord._id} className="p-2.5 rounded-xl bg-surface-50 dark:bg-surface-800/40 text-xs flex items-center justify-between">
                    <div>
                      <div className="font-mono font-bold text-surface-900 dark:text-white">{ord.orderNumber}</div>
                      <div className="text-[11px] text-surface-400">{ord.customer?.email}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold font-mono text-emerald-600 dark:text-emerald-400">${ord.totalAmount.toFixed(2)}</div>
                      <Badge variant="success" className="text-[9px] uppercase px-1.5 py-0">{ord.overallStatus}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Vendor Feed */}
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-surface-500 flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5" /> Vendor Onboarding
              </span>
              <div className="space-y-2">
                {data?.recentActivity?.vendors?.map((v) => (
                  <div key={v._id} className="p-2.5 rounded-xl bg-surface-50 dark:bg-surface-800/40 text-xs flex items-center justify-between">
                    <div>
                      <div className="font-bold text-surface-900 dark:text-white">{v.storeName}</div>
                      <div className="text-[11px] text-surface-400">{new Date(v.createdAt).toLocaleDateString()}</div>
                    </div>
                    <Badge variant={v.status === 'approved' ? 'success' : 'warning'} className="text-[10px] capitalize">
                      {v.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews Feed */}
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-surface-500 flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5" /> Customer Reviews
              </span>
              <div className="space-y-2">
                {data?.recentActivity?.reviews?.map((r) => (
                  <div key={r._id} className="p-2.5 rounded-xl bg-surface-50 dark:bg-surface-800/40 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-surface-900 dark:text-white truncate max-w-[150px]">{r.product?.title || 'Product'}</span>
                      <div className="flex items-center text-amber-400 text-[11px]">
                        <Star className="w-3 h-3 fill-amber-400 mr-0.5" /> {r.rating}
                      </div>
                    </div>
                    <p className="text-[11px] text-surface-400 line-clamp-1 italic">"{r.title}"</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default AdminAnalyticsView;
