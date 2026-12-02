import React from 'react';
import { Link } from 'react-router-dom';
import { History, Trash2, ArrowRight, Sparkles } from 'lucide-react';
import { useRecentlyViewedStore } from '../../store/recentlyViewedStore';
import { ProductCard } from './ProductCard';
import { Button } from '../ui/Button';

export function RecentlyViewedRail({ currentProductId = null, className = '' }) {
  const { recentProducts, clearRecent } = useRecentlyViewedStore();

  // Exclude current product if viewing a detail page
  const filtered = recentProducts.filter((p) => p._id !== currentProductId);

  if (filtered.length === 0) return null;

  return (
    <section className={`w-full py-8 border-t border-surface-200 dark:border-surface-800 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 flex items-center justify-center">
            <History className="w-4 h-4 text-brand-500" />
          </div>
          <div>
            <h2 className="text-xl font-black text-surface-900 dark:text-white flex items-center gap-2">
              Recently Viewed
            </h2>
            <p className="text-xs text-surface-400">
              Pick up where you left off in your browsing session
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={clearRecent}
          className="text-xs text-surface-400 hover:text-rose-500 transition-colors flex items-center gap-1 self-start sm:self-center"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear History</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6 gap-4 sm:gap-6">
        {filtered.slice(0, 6).map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default RecentlyViewedRail;
