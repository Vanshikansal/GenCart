import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '../lib/zodResolver';
import { z } from 'zod';
import { Store, Mail, Lock, User, FileText, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../context/ToastContext';
import { useAuthStore } from '../store/authStore';

const vendorRegisterSchema = z
  .object({
    name: z.string().min(2, 'Owner name must be at least 2 characters'),
    email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
    storeName: z.string().min(2, 'Store name must be at least 2 characters'),
    storeDescription: z.string().max(500, 'Description cannot exceed 500 characters').optional(),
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

export function VendorRegister() {
  const toast = useToast();
  const navigate = useNavigate();
  const { registerVendor, error: storeError, clearError } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(vendorRegisterSchema),
    defaultValues: {
      name: '',
      email: '',
      storeName: '',
      storeDescription: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    clearError();

    const result = await registerVendor({
      name: data.name,
      email: data.email,
      storeName: data.storeName,
      storeDescription: data.storeDescription,
      password: data.password,
    });
    setIsSubmitting(false);

    if (result.success) {
      toast.info(
        'Your vendor application was submitted. Account status is pending administrator review.',
        'Vendor Application Received'
      );
      navigate('/vendor', { replace: true });
    } else {
      toast.error(result.error, 'Vendor Registration Failed');
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12 w-full flex-1 flex flex-col justify-center">
      <Card className="shadow-lg border-surface-200 dark:border-surface-800">
        <CardHeader className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-accent-500/10 text-accent-600 dark:text-accent-400 flex items-center justify-center mx-auto">
            <Store className="w-6 h-6" />
          </div>
          <div className="flex items-center justify-center gap-2">
            <Badge variant="accent" dot>Vendor Portal Onboarding</Badge>
          </div>
          <CardTitle className="text-2xl font-black">Register Your Vendor Store</CardTitle>
          <CardDescription>
            Join GenCart as an independent merchant and reach thousands of AI-directed shoppers
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Approval Process Notice */}
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <strong>Administrator Approval Required:</strong> To guarantee quality and safety,
              new vendor accounts are set to <span className="font-semibold underline">Pending Review</span> upon registration.
              You will be able to access your vendor dashboard immediately in view mode.
            </div>
          </div>

          {storeError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs">
              {storeError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Merchant Name"
                type="text"
                placeholder="Bob Smith"
                leftIcon={<User className="w-4 h-4" />}
                error={errors.name?.message}
                {...register('name')}
              />

              <Input
                label="Store Brand Name"
                type="text"
                placeholder="Apex Gadgets"
                leftIcon={<Store className="w-4 h-4" />}
                error={errors.storeName?.message}
                {...register('storeName')}
              />
            </div>

            <Input
              label="Business Email"
              type="email"
              placeholder="contact@apexgadgets.com"
              leftIcon={<Mail className="w-4 h-4" />}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Store Description / Specialties"
              type="text"
              placeholder="Curated smart audio, wearables, and computing peripherals"
              leftIcon={<FileText className="w-4 h-4" />}
              error={errors.storeDescription?.message}
              {...register('storeDescription')}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                leftIcon={<Lock className="w-4 h-4" />}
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
            </div>

            <Button
              type="submit"
              variant="accent"
              className="w-full mt-2"
              isLoading={isSubmitting}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Submit Vendor Application
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-center border-t border-surface-100 dark:border-surface-800 text-xs text-surface-500">
          <span>Already registered as a vendor?</span>
          <Link
            to="/login"
            className="ml-1 text-accent-600 dark:text-accent-400 font-semibold hover:underline"
          >
            Sign in to Vendor Hub
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

export default VendorRegister;
