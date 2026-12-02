import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '../lib/zodResolver';
import { z } from 'zod';
import { Mail, Lock, LogIn, Sparkles, Shield, Store, User, ArrowRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../context/ToastContext';
import { useAuthStore } from '../store/authStore';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export function Login() {
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { login, error: storeError, clearError } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = location.state?.from?.pathname;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const demoAccounts = [
    {
      role: 'Admin',
      email: 'admin@gencart.com',
      password: 'Admin@GenCart2026',
      icon: Shield,
      badge: 'danger',
    },
    {
      role: 'Vendor',
      email: 'vendor@gencart.com',
      password: 'Vendor@GenCart2026',
      icon: Store,
      badge: 'brand',
    },
    {
      role: 'Customer',
      email: 'customer@gencart.com',
      password: 'Customer@GenCart2026',
      icon: User,
      badge: 'accent',
    },
  ];

  const fillDemo = (email, password) => {
    setValue('email', email);
    setValue('password', password);
    clearError();
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    clearError();

    const result = await login(data.email, data.password);
    setIsSubmitting(false);

    if (result.success) {
      toast.success(`Welcome back, ${result.user.name}!`, 'Logged In');

      // Navigate to destination or role-appropriate dashboard
      if (from) {
        navigate(from, { replace: true });
      } else if (result.user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (result.user.role === 'vendor') {
        navigate('/vendor', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } else {
      toast.error(result.error, 'Login Failed');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 w-full flex-1 flex flex-col justify-center">
      <Card className="shadow-lg border-surface-200 dark:border-surface-800">
        <CardHeader className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-accent-500 flex items-center justify-center text-white mx-auto shadow-md shadow-brand-500/20">
            <LogIn className="w-6 h-6" />
          </div>
          <CardTitle className="text-2xl font-black">Sign In to GenCart</CardTitle>
          <CardDescription>
            Enter your email and password or use a quick 1-click test account
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Quick 1-Click Demo Logins */}
          <div className="p-3.5 rounded-2xl bg-surface-100/70 dark:bg-surface-800/60 border border-surface-200 dark:border-surface-700/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-surface-500 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" /> 1-Click Demo Accounts
              </span>
              <span className="text-[10px] text-surface-400">Click to autofill</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {demoAccounts.map((demo) => {
                const Icon = demo.icon;
                return (
                  <button
                    key={demo.role}
                    type="button"
                    onClick={() => fillDemo(demo.email, demo.password)}
                    className="p-2 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 hover:border-brand-500 text-left transition-all group flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="w-3.5 h-3.5 text-surface-500 group-hover:text-brand-500" />
                      <Badge variant={demo.badge} className="text-[9px] px-1.5 py-0">
                        {demo.role}
                      </Badge>
                    </div>
                    <span className="text-[11px] font-semibold text-surface-700 dark:text-surface-300 truncate">
                      {demo.role}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {storeError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs">
              {storeError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@domain.com"
              leftIcon={<Mail className="w-4 h-4" />}
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="space-y-1">
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                leftIcon={<Lock className="w-4 h-4" />}
                error={errors.password?.message}
                {...register('password')}
              />
              <div className="flex justify-end pt-0.5">
                <Link
                  to="/forgot-password"
                  className="text-xs text-brand-600 dark:text-brand-400 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full mt-2"
              isLoading={isSubmitting}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex-col gap-2 pt-2 border-t border-surface-100 dark:border-surface-800 text-xs text-center text-surface-500">
          <div>
            <span>New customer?</span>
            <Link
              to="/register"
              className="ml-1 text-brand-600 dark:text-brand-400 font-semibold hover:underline"
            >
              Create Customer Account
            </Link>
          </div>
          <div>
            <span>Want to sell on GenCart?</span>
            <Link
              to="/register-vendor"
              className="ml-1 text-accent-600 dark:text-accent-400 font-semibold hover:underline"
            >
              Register as Vendor
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

export default Login;
