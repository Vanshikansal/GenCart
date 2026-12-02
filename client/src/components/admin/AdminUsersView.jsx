import React, { useState, useEffect } from 'react';
import { Users, Search, ShieldCheck, UserX, UserCheck, Filter, RefreshCw } from 'lucide-react';
import { getAdminUsers, updateUserStatus } from '../../lib/analyticsApi';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { Skeleton } from '../ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import { useAuthStore } from '../../store/authStore';

export function AdminUsersView() {
  const toast = useToast();
  const { user: currentAdmin } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, pages: 1 });
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = async (page = 1) => {
    setLoading(true);
    try {
      const res = await getAdminUsers({
        search: search || undefined,
        role: roleFilter || undefined,
        status: statusFilter || undefined,
        page,
        limit: 15,
      });
      setUsers(res.users);
      if (res.meta) setPagination(res.meta);
    } catch (err) {
      toast.error('Failed to load user accounts', 'Admin Error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, roleFilter, statusFilter]);

  const handleToggleStatus = async (user) => {
    const newStatus = user.status === 'active' ? 'suspended' : 'active';
    if (user._id === currentAdmin?._id && newStatus === 'suspended') {
      toast.error('You cannot suspend your own admin account.', 'Operation Forbidden');
      return;
    }

    setUpdatingId(user._id);
    try {
      await updateUserStatus(user._id, newStatus);
      toast.success(`User ${user.email} is now ${newStatus}.`, 'Status Updated');
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, status: newStatus } : u))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update user status', 'Update Failed');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <Card className="space-y-4">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-800 pb-4">
        <div>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Users className="w-5 h-5 text-brand-500" />
            User Account Management
          </CardTitle>
          <p className="text-xs text-surface-400 mt-0.5">
            View, filter, and moderate all Customer, Vendor, and Admin accounts
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="brand">{pagination.total} Accounts Registered</Badge>
          <Button
            size="sm"
            variant="outline"
            onClick={() => fetchUsers(pagination.page)}
            isLoading={loading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Filter bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
            <Input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 text-xs"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-xs text-surface-700 dark:text-surface-200"
          >
            <option value="">All Roles (Customer, Vendor, Admin)</option>
            <option value="customer">Customers</option>
            <option value="vendor">Vendors</option>
            <option value="admin">Admins</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-xs text-surface-700 dark:text-surface-200"
          >
            <option value="">All Statuses (Active, Suspended, Pending)</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-surface-200 dark:border-surface-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-100 dark:bg-surface-800/80 text-surface-600 dark:text-surface-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-3">User</th>
                <th className="p-3">Role</th>
                <th className="p-3">Status</th>
                <th className="p-3">Joined Date</th>
                <th className="p-3 text-right">Moderation Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={5} className="p-3">
                      <Skeleton className="h-6 w-full rounded-md" />
                    </td>
                  </tr>
                ))
              ) : users.length > 0 ? (
                users.map((u) => (
                  <tr key={u._id} className="hover:bg-surface-50/50 dark:hover:bg-surface-800/40 transition-colors">
                    <td className="p-3">
                      <div className="font-bold text-surface-900 dark:text-white">{u.name}</div>
                      <div className="text-[11px] text-surface-400 font-mono">{u.email}</div>
                    </td>
                    <td className="p-3">
                      <Badge
                        variant={u.role === 'admin' ? 'danger' : u.role === 'vendor' ? 'brand' : 'secondary'}
                        className="capitalize font-semibold text-[10px]"
                      >
                        {u.role}
                      </Badge>
                    </td>
                    <td className="p-3">
                      <Badge
                        variant={u.status === 'active' ? 'success' : u.status === 'suspended' ? 'danger' : 'warning'}
                        dot
                        className="capitalize text-[10px]"
                      >
                        {u.status}
                      </Badge>
                    </td>
                    <td className="p-3 text-surface-400 text-[11px]">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-3 text-right">
                      {u._id === currentAdmin?._id ? (
                        <span className="text-[11px] text-surface-400 italic">Current Session</span>
                      ) : (
                        <Button
                          size="xs"
                          variant={u.status === 'active' ? 'danger' : 'outline'}
                          onClick={() => handleToggleStatus(u)}
                          isLoading={updatingId === u._id}
                          leftIcon={u.status === 'active' ? <UserX className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                        >
                          {u.status === 'active' ? 'Suspend' : 'Activate'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-xs text-surface-400">
                    No users matching active filters.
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
              Page {pagination.page} of {pagination.pages} ({pagination.total} accounts)
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                size="xs"
                variant="outline"
                disabled={pagination.page <= 1}
                onClick={() => fetchUsers(pagination.page - 1)}
              >
                Previous
              </Button>
              <Button
                size="xs"
                variant="outline"
                disabled={pagination.page >= pagination.pages}
                onClick={() => fetchUsers(pagination.page + 1)}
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

export default AdminUsersView;
