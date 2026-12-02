import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Store, Search, CheckCircle, XCircle, ExternalLink, RefreshCw, AlertCircle } from 'lucide-react';
import { getAdminVendors } from '../../lib/analyticsApi';
import api from '../../lib/api';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { Skeleton } from '../ui/Skeleton';
import { useToast } from '../../context/ToastContext';

export function AdminVendorsView() {
  const toast = useToast();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const res = await getAdminVendors({
        search: search || undefined,
        status: statusFilter || undefined,
      });
      setVendors(res.vendors);
    } catch (err) {
      toast.error('Failed to load merchant vendors', 'Admin Error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, [search, statusFilter]);

  const handleModerate = async (vendorId, status) => {
    setUpdatingId(vendorId);
    try {
      await api.patch(`/vendors/${vendorId}/moderate`, { status });
      toast.success(`Vendor has been marked as ${status}.`, 'Vendor Moderated');
      setVendors((prev) =>
        prev.map((v) => (v._id === vendorId ? { ...v, status } : v))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not moderate vendor', 'Action Failed');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <Card className="space-y-4">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-800 pb-4">
        <div>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Store className="w-5 h-5 text-emerald-500" />
            Vendor Onboarding & Storefront Directory
          </CardTitle>
          <p className="text-xs text-surface-400 mt-0.5">
            Approve applications, inspect store performance, and manage marketplace merchants
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="brand">{vendors.length} Total Vendors</Badge>
          <Button
            size="sm"
            variant="outline"
            onClick={fetchVendors}
            isLoading={loading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Search & Filter */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
            <Input
              type="text"
              placeholder="Search storefront name or description..."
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
            <option value="">All Statuses (Pending, Approved, Rejected, Suspended)</option>
            <option value="pending">Pending Approval</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        {/* Vendors Table */}
        <div className="overflow-x-auto rounded-xl border border-surface-200 dark:border-surface-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-100 dark:bg-surface-800/80 text-surface-600 dark:text-surface-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-3">Storefront</th>
                <th className="p-3">Merchant User</th>
                <th className="p-3">Products</th>
                <th className="p-3">Lifetime Sales</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
              {loading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="p-3">
                      <Skeleton className="h-6 w-full rounded-md" />
                    </td>
                  </tr>
                ))
              ) : vendors.length > 0 ? (
                vendors.map((v) => (
                  <tr key={v._id} className="hover:bg-surface-50/50 dark:hover:bg-surface-800/40 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-surface-200 dark:bg-surface-700 flex items-center justify-center font-bold text-surface-700 dark:text-surface-200 shrink-0">
                          {v.logo ? (
                            <img src={v.logo} alt={v.storeName} className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            v.storeName.charAt(0)
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-surface-900 dark:text-white flex items-center gap-1.5">
                            {v.storeName}
                            {v.slug && (
                              <Link
                                to={`/vendors/store/${v.slug}`}
                                target="_blank"
                                className="text-surface-400 hover:text-brand-500 transition-colors"
                                title="View storefront"
                              >
                                <ExternalLink className="w-3 h-3" />
                              </Link>
                            )}
                          </div>
                          <div className="text-[11px] text-surface-400 line-clamp-1 max-w-[220px]">
                            {v.storeDescription || 'No description provided'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="font-medium text-surface-900 dark:text-white">{v.user?.name || 'N/A'}</div>
                      <div className="text-[11px] text-surface-400 font-mono">{v.user?.email || 'N/A'}</div>
                    </td>
                    <td className="p-3 font-mono font-semibold text-surface-700 dark:text-surface-300">
                      {v.productCount || 0} SKUs
                    </td>
                    <td className="p-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      ${(v.totalSales || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="p-3">
                      <Badge
                        variant={v.status === 'approved' ? 'success' : v.status === 'rejected' ? 'danger' : 'warning'}
                        dot
                        className="capitalize text-[10px]"
                      >
                        {v.status}
                      </Badge>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {v.status === 'pending' ? (
                          <>
                            <Button
                              size="xs"
                              variant="primary"
                              onClick={() => handleModerate(v._id, 'approved')}
                              isLoading={updatingId === v._id}
                              leftIcon={<CheckCircle className="w-3 h-3" />}
                            >
                              Approve
                            </Button>
                            <Button
                              size="xs"
                              variant="danger"
                              onClick={() => handleModerate(v._id, 'rejected')}
                              isLoading={updatingId === v._id}
                              leftIcon={<XCircle className="w-3 h-3" />}
                            >
                              Reject
                            </Button>
                          </>
                        ) : v.status === 'approved' ? (
                          <Button
                            size="xs"
                            variant="outline"
                            className="text-rose-600 border-rose-300 hover:bg-rose-50"
                            onClick={() => handleModerate(v._id, 'suspended')}
                            isLoading={updatingId === v._id}
                          >
                            Suspend
                          </Button>
                        ) : (
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => handleModerate(v._id, 'approved')}
                            isLoading={updatingId === v._id}
                          >
                            Re-activate
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-xs text-surface-400">
                    No vendors found matching active filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

export default AdminVendorsView;
