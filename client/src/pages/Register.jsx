import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '../lib/zodResolver';
import { z } from 'zod';
import { Mail, Lock, User, UserPlus, ArrowRight, Store, CheckCircle2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../context/ToastContext';
import { useAuthStore } from '../store/authStore';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'Password must contain an uppercase letter, lowercase letter, and number'
      ),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export function Register() {
  const toast = useToast();
  const navigate = useNavigate();
  const { registerCustomer, error: storeError, clearError } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    clearError();

    const result = await registerCustomer({
      name: data.name,
      email: data.email,
      password: data.password,
    });
    setIsSubmitting(false);

    if (result.success) {
      toast.success(`Account created! Welcome to GenCart, ${result.user.name}.`, 'Registered');
      navigate('/', { replace: true });
    } else {
      toast.error(result.error, 'Registration Failed');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 w-full flex-1 flex flex-col justify-center">
      <Card className="shadow-lg border-surface-200 dark:border-surface-800">
        <CardHeader className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto">
            <UserPlus className="w-6 h-6" />
          </div>
          <div className="flex items-center justify-center gap-2">
            <Badge variant="brand" dot>Customer Account</Badge>
          </div>
          <CardTitle className="text-2xl font-black">Create Customer Account</CardTitle>
          <CardDescription>
            Join GenCart for personalized AI product recommendations and multi-vendor checkout
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {storeError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs">
              {storeError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              placeholder="Sarah Connor"
              leftIcon={<User className="w-4 h-4" />}
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="sarah@domain.com"
              leftIcon={<Mail className="w-4 h-4" />}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock className="w-4 h-4" />}
              helperText="Min 8 characters with 1 uppercase, 1 lowercase, and 1 number"
              error={errors.password?.message}
              {...register('password')}
            />

            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock className="w-4 h-4" />}
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />

            <Button
              type="submit"
              variant="primary"
              className="w-full mt-2"
              isLoading={isSubmitting}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Complete Registration
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex-col gap-3 pt-3 border-t border-surface-100 dark:border-surface-800 text-xs text-center text-surface-500">
          <div className="p-3 rounded-xl bg-surface-100 dark:bg-surface-800/80 w-full flex items-center justify-between">
            <span className="text-surface-700 dark:text-surface-300 font-medium">Are you a merchant?</span>
            <Link to="/register-vendor">
              <Button size="xs" variant="accent" leftIcon={<Store className="w-3.5 h-3.5" />}>
                Vendor Onboarding
              </Button>
            </Link>
          </div>

          <div>
            <span>Already have an account?</span>
            <Link
              to="/login"
              className="ml-1 text-brand-600 dark:text-brand-400 font-semibold hover:underline"
            >
              Sign In here
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

export default Register;
