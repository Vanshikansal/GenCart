import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Store, ShieldCheck, User } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';

export function ProtectedRoute({ allowedRoles, children }) {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 w-full space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="w-12 h-12 rounded-2xl" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-4 w-1/4" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const roleDestinations = {
      admin: { name: 'Admin Console', path: '/admin', icon: ShieldCheck },
      vendor: { name: 'Vendor Hub', path: '/vendor', icon: Store },
      customer: { name: 'Customer Marketplace', path: '/', icon: User },
    };
    const destination = roleDestinations[user.role] || { name: 'Home', path: '/', icon: User };
    const DestIcon = destination.icon;

    return (
      <div className="max-w-lg mx-auto px-4 py-20 w-full flex-1 flex flex-col justify-center">
        <Card className="border-rose-500/30 dark:border-rose-500/20 text-center p-8 space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <Badge variant="danger" dot>
              Role Restriction Enforced
            </Badge>
            <CardTitle className="text-2xl font-bold">Access Restricted</CardTitle>
            <CardDescription className="text-sm">
              This portal requires <strong className="text-surface-900 dark:text-white capitalize">[{allowedRoles.join(', ')}]</strong> privilege.
              You are currently authenticated as <strong className="text-brand-600 dark:text-brand-400 capitalize">[{user.role}]</strong>.
            </CardDescription>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to={destination.path}>
              <Button variant="primary" leftIcon={<DestIcon className="w-4 h-4" />}>
                Go to {destination.name}
              </Button>
            </Link>
            <Link to="/">
              <Button variant="outline" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Return Home
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
