import React from 'react';
import { Filter, X, RotateCcw, Star, Check } from 'lucide-react';
import { Button } from '../ui/Button';

export function ProductFilters({
  categories = [],
  brands = [],
  selectedCategory,
  onSelectCategory,
  selectedBrands = [],
  onToggleBrand,
  priceRange,
  onPriceChange,
  minRating,
  onSelectRating,
  inStockOnly,
  onToggleInStock,
  onResetFilters,
  className = '',
}) {
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-surface-200 dark:border-surface-800">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-brand-500" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-surface-900 dark:text-white">
            Filters
          </h3>
        </div>
        <button
          type="button"
          onClick={onResetFilters}
          className="text-xs text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 font-medium"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Category Filter */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-surface-500 dark:text-surface-400">
          Categories
        </h4>
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => onSelectCategory('')}
            className={`w-full text-left text-xs px-2.5 py-1.5 rounded-lg transition-all flex items-center justify-between ${
              !selectedCategory
                ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold'
                : 'text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800'
            }`}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => onSelectCategory(cat.slug)}
              className={`w-full text-left text-xs px-2.5 py-1.5 rounded-lg transition-all flex items-center justify-between ${
                selectedCategory === cat.slug
                  ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold'
                  : 'text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              <span className="text-[10px] bg-surface-200 dark:bg-surface-800 px-1.5 py-0.5 rounded-full text-surface-500">
                {cat.productCount || 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="space-y-2.5 pt-3 border-t border-surface-200 dark:border-surface-800">
        <h4 className="text-xs font-bold uppercase tracking-wider text-surface-500 dark:text-surface-400">
          Price Range ($)
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] text-surface-400 uppercase">Min</label>
            <input
              type="number"
              min="0"
              placeholder="0"
              value={priceRange.min}
              onChange={(e) => onPriceChange('min', e.target.value)}
              className="w-full bg-white dark:bg-surface-900 border border-surface-300 dark:border-surface-700 rounded-lg px-2.5 py-1.5 text-xs text-surface-900 dark:text-surface-100 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="text-[10px] text-surface-400 uppercase">Max</label>
            <input
              type="number"
              min="0"
              placeholder="3500"
              value={priceRange.max}
              onChange={(e) => onPriceChange('max', e.target.value)}
              className="w-full bg-white dark:bg-surface-900 border border-surface-300 dark:border-surface-700 rounded-lg px-2.5 py-1.5 text-xs text-surface-900 dark:text-surface-100 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
        </div>
      </div>

      {/* Brand Filter */}
      {brands.length > 0 && (
        <div className="space-y-2.5 pt-3 border-t border-surface-200 dark:border-surface-800">
          <h4 className="text-xs font-bold uppercase tracking-wider text-surface-500 dark:text-surface-400">
            Brands
          </h4>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {brands.map((b) => {
              const isChecked = selectedBrands.includes(b);
              return (
                <label
                  key={b}
                  className="flex items-center gap-2.5 text-xs text-surface-700 dark:text-surface-300 cursor-pointer hover:text-brand-500 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggleBrand(b)}
                    className="w-3.5 h-3.5 rounded border-surface-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                  />
                  <span>{b}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Rating Filter */}
      <div className="space-y-2 pt-3 border-t border-surface-200 dark:border-surface-800">
        <h4 className="text-xs font-bold uppercase tracking-wider text-surface-500 dark:text-surface-400">
          Minimum Rating
        </h4>
        <div className="space-y-1">
          {[4, 3, 2].map((stars) => (
            <button
              key={stars}
              type="button"
              onClick={() => onSelectRating(minRating === stars ? 0 : stars)}
              className={`w-full text-left text-xs px-2.5 py-1.5 rounded-lg transition-all flex items-center justify-between ${
                minRating === stars
                  ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold'
                  : 'text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800'
              }`}
            >
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3 h-3 ${
                      i < stars ? 'fill-amber-400 text-amber-400' : 'text-surface-300 dark:text-surface-700'
                    }`}
                  />
                ))}
                <span className="ml-1">& Up</span>
              </div>
              {minRating === stars && <Check className="w-3.5 h-3.5 text-brand-500" />}
            </button>
          ))}
        </div>
      </div>

      {/* In Stock Only Toggle */}
      <div className="pt-3 border-t border-surface-200 dark:border-surface-800">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs font-semibold text-surface-700 dark:text-surface-300">
            In Stock Only
          </span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={onToggleInStock}
            className="w-4 h-4 rounded border-surface-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
}

export default ProductFilters;
