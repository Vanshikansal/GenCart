import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send, CheckCircle2, KeyRound } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';
import api from '../lib/api';

export function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [debugToken, setDebugToken] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setIsSubmitting(true);
    try {
      const response = await api.post('/auth/forgot-password', { email });
      setSubmitted(true);
      if (response.data?.data?.debugResetToken) {
        setDebugToken(response.data.data.debugResetToken);
      }
      toast.success('Reset instructions sent to your email address.', 'Request Sent');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to process password reset.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 w-full flex-1 flex flex-col justify-center">
      <Card className="shadow-lg border-surface-200 dark:border-surface-800">
        <CardHeader className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto">
            <KeyRound className="w-6 h-6" />
          </div>
          <CardTitle className="text-2xl font-black">Reset Password</CardTitle>
          <CardDescription>
            Enter your email and we'll send a secure password reset link
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {submitted ? (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-sm space-y-3">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Instructions Sent
              </div>
              <p className="text-xs leading-relaxed">
                If <strong className="text-surface-900 dark:text-white">{email}</strong> exists in
                our system, you will receive password recovery instructions shortly.
              </p>
              {debugToken && (
                <div className="mt-2 pt-2 border-t border-emerald-500/20 text-xs">
                  <span className="font-mono font-bold block mb-1">Developer Mode Token:</span>
                  <Link
                    to={`/reset-password/${debugToken}`}
                    className="text-brand-600 dark:text-brand-400 underline break-all font-mono"
                  >
                    Click to test reset password using token
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="you@domain.com"
                leftIcon={<Mail className="w-4 h-4" />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                isLoading={isSubmitting}
                rightIcon={<Send className="w-4 h-4" />}
              >
                Send Reset Link
              </Button>
            </form>
          )}
        </CardContent>

        <CardFooter className="justify-center border-t border-surface-100 dark:border-surface-800 text-xs text-surface-500">
          <Link
            to="/login"
            className="flex items-center gap-1.5 text-surface-600 dark:text-surface-400 hover:text-brand-500 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

export default ForgotPassword;
