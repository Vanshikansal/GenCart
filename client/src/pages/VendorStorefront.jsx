import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Store, Star, ShieldCheck, Mail, Package, ChevronRight } from 'lucide-react';
import api from '../lib/api';
import ProductCard from '../components/products/ProductCard';
import { Skeleton, SkeletonCard } from '../components/ui/Skeleton';
import { Badge } from '../components/ui/Badge';

export function VendorStorefront() {
  const { slug } = useParams();
  const [storeData, setStoreData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStore() {
      setLoading(true);
      try {
        const response = await api.get(`/vendors/store/${slug}`);
        setStoreData(response.data.data);
      } catch (err) {
        console.error('Failed to load store:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchStore();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        <Skeleton className="h-48 w-full rounded-3xl" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (!storeData) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-surface-900 dark:text-white">Storefront Not Found</h2>
        <p className="text-xs text-surface-500">
          The requested vendor store could not be found.
        </p>
        <Link to="/products" className="text-brand-500 underline text-sm">
          Browse Marketplace Catalog
        </Link>
      </div>
    );
  }

  const { vendor, products } = storeData;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 w-full space-y-10">
      {/* Store Banner & Brand Header */}
      <div className="relative rounded-3xl overflow-hidden bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-sm">
        {/* Banner Graphic */}
        <div className="h-44 sm:h-56 w-full overflow-hidden bg-gradient-to-r from-brand-600 via-emerald-600 to-accent-600 relative">
          {vendor.banner && (
            <img
              src={vendor.banner}
              alt=""
              className="w-full h-full object-cover object-center opacity-40 mix-blend-overlay"
            />
          )}
        </div>

        {/* Store Avatar & Profile Row */}
        <div className="px-6 sm:px-8 pb-6 pt-0 relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14">
          <div className="flex items-end gap-4">
            <div className="w-24 h-24 rounded-2xl bg-white dark:bg-surface-900 border-4 border-white dark:border-surface-900 shadow-xl overflow-hidden shrink-0 flex items-center justify-center">
              {vendor.logo ? (
                <img src={vendor.logo} alt="" className="w-full h-full object-cover" />
              ) : (
                <Store className="w-10 h-10 text-brand-600" />
              )}
            </div>

            <div className="space-y-1 pb-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-surface-900 dark:text-white">
                  {vendor.storeName}
                </h1>
                <Badge variant="brand" dot>
                  Verified Merchant
                </Badge>
              </div>
              <p className="text-xs text-surface-500 line-clamp-2 max-w-xl">
                {vendor.description || 'Verified merchant storefront on GenCart Marketplace.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-end text-xs">
            <div className="p-2.5 rounded-xl bg-surface-100 dark:bg-surface-800 flex items-center gap-1.5 font-bold">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{vendor.rating?.average ? vendor.rating.average.toFixed(1) : '4.9'}</span>
              <span className="text-surface-400 font-normal">({vendor.rating?.count || 120})</span>
            </div>
            <div className="p-2.5 rounded-xl bg-surface-100 dark:bg-surface-800 flex items-center gap-1.5 font-bold">
              <Package className="w-4 h-4 text-brand-500" />
              <span>{products.length} Products</span>
            </div>
          </div>
        </div>
      </div>

      {/* Store Catalog */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-surface-200 dark:border-surface-800 pb-4">
          <div>
            <h2 className="text-xl font-bold text-surface-900 dark:text-white">
              Products by {vendor.storeName}
            </h2>
            <p className="text-xs text-surface-500 mt-0.5">
              Browse all items listed by this verified merchant
            </p>
          </div>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-6">
            {products.map((p) => (
              <ProductCard key={p._id} product={{ ...p, vendorProfile: vendor }} />
            ))}
          </div>
        ) : (
          <div className="p-12 text-center rounded-2xl border border-surface-200 dark:border-surface-800 text-surface-400">
            This merchant currently has no active products listed.
          </div>
        )}
      </div>
    </div>
  );
}

export default VendorStorefront;
