import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HelpCircle, ArrowLeft, Search, ShoppingBag, Compass } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { SEO } from '../components/common/SEO';

export function NotFound() {
  const navigate = useNavigate();

  const suggestedLinks = [
    { label: 'Browse All Products', href: '/products' },
    { label: 'Smart Home', href: '/products?category=smart-home' },
    { label: 'Wearables & Health', href: '/products?category=wearables' },
    { label: 'AI Audio Gear', href: '/products?category=audio' },
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
      <SEO title="404 Page Not Found" description="The requested page could not be found on GenCart." />

      <div className="relative mb-6">
        <div className="w-24 h-24 rounded-3xl bg-brand-500/10 dark:bg-brand-500/15 border border-brand-500/20 flex items-center justify-center text-brand-500 mx-auto">
          <Compass className="w-12 h-12 stroke-[1.5] animate-pulse" />
        </div>
        <span className="absolute -top-2 -right-2 px-2.5 py-0.5 rounded-full text-xs font-black bg-rose-500 text-white shadow-md">
          404
        </span>
      </div>

      <h1 className="text-3xl sm:text-4xl font-black text-surface-900 dark:text-white">
        Destination Not Found
      </h1>
      <p className="text-xs sm:text-sm text-surface-400 max-w-md mt-2 mb-8 leading-relaxed">
        The catalog item or URL you requested could not be located. It may have moved or been updated by a merchant.
      </p>

      {/* Suggested navigation destinations */}
      <div className="max-w-md w-full bg-surface-50 dark:bg-surface-900/60 border border-surface-200 dark:border-surface-800 rounded-2xl p-5 mb-8">
        <p className="text-xs font-bold text-surface-500 uppercase tracking-wider mb-3">
          Popular Destinations
        </p>
        <div className="grid grid-cols-2 gap-2">
          {suggestedLinks.map((item) => (
            <Link
              key={item.label}
              to={item.href}
              className="p-2.5 rounded-xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 hover:border-brand-500 hover:text-brand-500 text-xs font-semibold text-surface-700 dark:text-surface-200 transition-colors truncate"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="md"
          onClick={() => navigate(-1)}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Go Back
        </Button>
        <Link to="/">
          <Button
            variant="primary"
            size="md"
            className="shadow-lg shadow-brand-500/25"
            leftIcon={<ShoppingBag className="w-4 h-4" />}
          >
            Explore Home
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
