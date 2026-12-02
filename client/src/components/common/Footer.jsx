import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Sparkles, Send, ShieldCheck, Heart } from 'lucide-react';
import { Button } from '../ui/Button';
import { useToast } from '../../context/ToastContext';

export function Footer() {
  const [email, setEmail] = useState('');
  const toast = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address.', 'Invalid Email');
      return;
    }
    toast.success('You have successfully subscribed to GenCart updates!', 'Subscribed!');
    setEmail('');
  };

  return (
    <footer className="border-t border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-950 text-surface-600 dark:text-surface-400 text-sm transition-colors mt-auto">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-500 flex items-center justify-center text-white">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <span className="text-xl font-black tracking-tight text-surface-900 dark:text-white">
                GenCart
              </span>
            </Link>
            <p className="text-sm leading-relaxed max-w-sm text-surface-500 dark:text-surface-400">
              The next-generation multi-vendor e-commerce marketplace powered by collaborative AI
              recommendations, real-time analytics, and role-based security.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20">
                <Sparkles className="w-3.5 h-3.5" /> AI Personalized
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 border border-surface-200 dark:border-surface-700">
                <ShieldCheck className="w-3.5 h-3.5 text-brand-500" /> RBAC Protected
              </span>
            </div>
          </div>

          {/* Column 1: Marketplace */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-surface-900 dark:text-surface-100">
              Marketplace
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/products" className="hover:text-brand-500 transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-brand-500 transition-colors">
                  Featured Categories
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-brand-500 transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-brand-500 transition-colors">
                  Trending Now
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Portals */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-surface-900 dark:text-surface-100">
              Portals
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/vendor" className="hover:text-brand-500 transition-colors">
                  Vendor Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-brand-500 transition-colors">
                  Admin Control Panel
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-brand-500 transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register-vendor" className="hover:text-brand-500 transition-colors">
                  Register as Vendor
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Newsletter */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-surface-900 dark:text-surface-100">
              Stay Informed
            </h4>
            <p className="text-xs text-surface-500 dark:text-surface-400">
              Get notified of seasonal drops and new AI recommendations.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-800 rounded-xl px-3 py-2 text-xs text-surface-900 dark:text-surface-100 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
                <Button type="submit" size="xs" variant="primary">
                  <Send className="w-3.5 h-3.5" />
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-12 border-t border-surface-200 dark:border-surface-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-surface-400">
          <p>© {new Date().getFullYear()} GenCart Inc. Built with clean architecture & modern UX.</p>
          <div className="flex items-center gap-1">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>for high-performance e-commerce</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
