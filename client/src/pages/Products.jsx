import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  PackageSearch,
  Sparkles,
  ArrowUpDown,
} from 'lucide-react';
import api from '../lib/api';
import ProductCard from '../components/products/ProductCard';
import ProductFilters from '../components/products/ProductFilters';
import { SkeletonCard } from '../components/ui/Skeleton';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { SEO } from '../components/common/SEO';
import { PageTransition } from '../components/layout/PageTransition';
import { RecentlyViewedRail } from '../components/products/RecentlyViewedRail';
import { trackInteraction } from '../lib/recommendations';

export function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  // State
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 12 });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Read URL search params
  const searchQuery = searchParams.get('search') || searchParams.get('q') || '';
  const selectedCategory = searchParams.get('category') || '';
  const brandParam = searchParams.get('brand') || '';
  const selectedBrands = useMemo(
    () => (brandParam ? brandParam.split(',') : []),
    [brandParam]
  );
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = Number(searchParams.get('minRating')) || 0;
  const inStockOnly = searchParams.get('inStock') === 'true';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page')) || 1;

  // Fetch filter metadata (categories and brands) once
  useEffect(() => {
    async function fetchMetadata() {
      try {
        const [catRes, brandRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products/brands'),
        ]);
        setCategories(catRes.data.data || []);
        setBrands(brandRes.data.data || []);
      } catch (err) {
        console.error('Failed to load catalog metadata:', err);
      }
    }
    fetchMetadata();
  }, []);

  // Fetch products matching active query params
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (selectedCategory) params.set('category', selectedCategory);
      if (brandParam) params.set('brand', brandParam);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (minRating > 0) params.set('minRating', minRating);
      if (inStockOnly) params.set('inStock', 'true');
      if (sort) params.set('sort', sort);
      params.set('page', page);
      params.set('limit', 12);

      const response = await api.get(`/products?${params.toString()}`);
      setProducts(response.data.data || []);
      if (response.data.meta) {
        setPagination(response.data.meta);
      }
      if (searchQuery && searchQuery.trim().length > 1) {
        trackInteraction('search', null, { query: searchQuery.trim() });
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory, brandParam, minPrice, maxPrice, minRating, inStockOnly, sort, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Param update helpers
  const updateParams = (newParams) => {
    const updated = new URLSearchParams(searchParams);
    Object.entries(newParams).forEach(([key, val]) => {
      if (val === undefined || val === null || val === '') {
        updated.delete(key);
      } else {
        updated.set(key, val);
      }
    });
    // Reset to page 1 unless specifically updating page
    if (!newParams.page) {
      updated.set('page', '1');
    }
    setSearchParams(updated);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = formData.get('search');
    updateParams({ q });
  };

  const handleSelectCategory = (catSlug) => {
    updateParams({ category: catSlug });
  };

  const handleToggleBrand = (brandName) => {
    const nextBrands = selectedBrands.includes(brandName)
      ? selectedBrands.filter((b) => b !== brandName)
      : [...selectedBrands, brandName];
    updateParams({ brand: nextBrands.join(',') });
  };

  const handlePriceChange = (field, val) => {
    if (field === 'min') updateParams({ minPrice: val });
    if (field === 'max') updateParams({ maxPrice: val });
  };

  const handleSelectRating = (rating) => {
    updateParams({ minRating: rating || undefined });
  };

  const handleToggleInStock = () => {
    updateParams({ inStock: inStockOnly ? undefined : 'true' });
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  return (
    <PageTransition className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 w-full space-y-8">
      <SEO
        title={searchQuery ? `Search: "${searchQuery}"` : 'Explore Curated Catalog'}
        description="Browse cutting-edge hardware, smart electronics, and intelligent gear from verified independent merchants."
      />
      {/* Top Banner / Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-3xl font-black text-surface-900 dark:text-white">
              Explore Catalog
            </h1>
            <Badge variant="brand" dot>
              {pagination.total} Products
            </Badge>
          </div>
          <p className="text-sm text-surface-500">
            High-performance hardware & gadgets curated across certified independent vendors.
          </p>
        </div>

        {/* Search Bar Form */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-md w-full">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400" />
            <input
              type="text"
              name="search"
              defaultValue={searchQuery}
              placeholder="Search by title, brand, or specs..."
              className="w-full bg-white dark:bg-surface-900 border border-surface-300 dark:border-surface-700 rounded-xl pl-9 pr-3 py-2 text-sm text-surface-900 dark:text-surface-100 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>
          <Button type="submit" size="sm" variant="primary">
            Search
          </Button>
        </form>
      </div>

      {/* Main Grid: Sidebar Filters + Products */}
      <div className="grid grid-cols-1 lg:grid-cols-4 xl:grid-cols-5 gap-8 items-start">
        {/* Desktop Filter Sidebar */}
        <div className="hidden lg:block p-6 rounded-2xl bg-white dark:bg-surface-900/60 border border-surface-200 dark:border-surface-800 shadow-sm sticky top-24">
          <ProductFilters
            categories={categories}
            brands={brands}
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
            selectedBrands={selectedBrands}
            onToggleBrand={handleToggleBrand}
            priceRange={{ min: minPrice, max: maxPrice }}
            onPriceChange={handlePriceChange}
            minRating={minRating}
            onSelectRating={handleSelectRating}
            inStockOnly={inStockOnly}
            onToggleInStock={handleToggleInStock}
            onResetFilters={handleResetFilters}
          />
        </div>

        {/* Products Column */}
        <div className="lg:col-span-3 xl:col-span-4 space-y-6">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-surface-900/80 border border-surface-200 dark:border-surface-800 shadow-sm text-xs">
            <div className="flex items-center gap-2">
              {/* Mobile Filter Button */}
              <Button
                size="xs"
                variant="outline"
                className="lg:hidden"
                onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
                leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
              >
                Filters
              </Button>
              <span className="text-surface-500">
                Showing{' '}
                <strong className="text-surface-900 dark:text-white">
                  {products.length ? (page - 1) * pagination.limit + 1 : 0} -{' '}
                  {Math.min(page * pagination.limit, pagination.total)}
                </strong>{' '}
                of <strong>{pagination.total}</strong> results
              </span>
            </div>

            {/* Sorting Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-surface-400 flex items-center gap-1 font-medium">
                <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
              </span>
              <select
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value })}
                className="bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-lg px-2.5 py-1.5 text-xs text-surface-900 dark:text-surface-100 font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
              >
                <option value="newest">Newest Arrivals</option>
                <option value="popular">Most Popular</option>
                <option value="rating">Highest Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Mobile Collapsible Filter Drawer */}
          {mobileFiltersOpen && (
            <div className="lg:hidden p-5 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-md">
              <ProductFilters
                categories={categories}
                brands={brands}
                selectedCategory={selectedCategory}
                onSelectCategory={handleSelectCategory}
                selectedBrands={selectedBrands}
                onToggleBrand={handleToggleBrand}
                priceRange={{ min: minPrice, max: maxPrice }}
                onPriceChange={handlePriceChange}
                minRating={minRating}
                onSelectRating={handleSelectRating}
                inStockOnly={inStockOnly}
                onToggleInStock={handleToggleInStock}
                onResetFilters={handleResetFilters}
              />
            </div>
          )}

          {/* Product Cards Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          ) : (
            <div className="p-12 text-center rounded-3xl border border-dashed border-surface-300 dark:border-surface-800 bg-white/50 dark:bg-surface-900/50 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800 text-surface-400 flex items-center justify-center mx-auto">
                <PackageSearch className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-surface-900 dark:text-white">
                  No products matched your filters
                </h3>
                <p className="text-xs text-surface-500 mt-1 max-w-sm mx-auto">
                  Try adjusting your price range, clearing brand selections, or searching for broader terms.
                </p>
              </div>
              <Button size="sm" variant="outline" onClick={handleResetFilters}>
                Clear All Filters
              </Button>
            </div>
          )}

          {/* Pagination Controls */}
          {pagination.pages > 1 && (
            <div className="pt-6 border-t border-surface-200 dark:border-surface-800 flex items-center justify-between">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => updateParams({ page: page - 1 })}
                leftIcon={<ChevronLeft className="w-4 h-4" />}
              >
                Previous
              </Button>

              <div className="flex items-center gap-1.5 text-xs font-semibold">
                {Array.from({ length: Math.min(5, pagination.pages) }).map((_, i) => {
                  const pageNumber = i + 1;
                  return (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => updateParams({ page: pageNumber })}
                      className={`w-8 h-8 rounded-xl font-bold transition-all ${
                        page === pageNumber
                          ? 'bg-brand-600 text-white shadow-sm'
                          : 'text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800'
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}
                {pagination.pages > 5 && <span className="text-surface-400">...</span>}
              </div>

              <Button
                size="sm"
                variant="outline"
                disabled={page >= pagination.pages}
                onClick={() => updateParams({ page: page + 1 })}
                rightIcon={<ChevronRight className="w-4 h-4" />}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Recently Viewed Session Rail */}
      <RecentlyViewedRail />
    </PageTransition>
  );
}

export default Products;
