import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Store, Check, Eye, Sparkles } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { LazyImage } from '../ui/LazyImage';
import { WishlistButton } from './WishlistButton';
import { useToast } from '../../context/ToastContext';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { trackInteraction } from '../../lib/recommendations';

export function ProductCard({ product, showQuickActions = true }) {
  const toast = useToast();
  const { addToCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const { openQuickView, openCartDrawer } = useUIStore();

  if (!product) return null;

  const primaryImage =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800';

  const isLowStock = product.stock > 0 && product.stock <= (product.lowStockThreshold || 5);
  const isOutOfStock = product.stock === 0;
  const finalPrice = product.finalPrice || (product.price * (1 - (product.discount || 0) / 100));

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    if (!isAuthenticated) {
      toast.info('Please sign in to add items to your cart.', 'Sign In Required');
      return;
    }
    const result = await addToCart(product._id, 1);
    if (result.success) {
      trackInteraction('add_to_cart', product._id);
      toast.success(`Added "${product.title}" to your cart.`, 'Item Added');
      openCartDrawer();
    } else {
      toast.error(result.error, 'Could not add to cart');
    }
  };

  const handleOpenQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView(product);
  };

  const handleProductClick = () => {
    trackInteraction('click', product._id);
  };

  return (
    <div className="group relative bg-white dark:bg-surface-900 border border-surface-200/90 dark:border-surface-800 rounded-3xl overflow-hidden hover:border-brand-500/50 dark:hover:border-brand-500/40 transition-all duration-300 hover:shadow-xl hover:-translate-y-1.5 flex flex-col h-full">
      {/* Thumbnail Container */}
      <div className="relative aspect-square w-full overflow-hidden bg-surface-100 dark:bg-surface-800/80">
        <Link
          to={`/products/${product.slug || product._id}`}
          onClick={handleProductClick}
          className="block w-full h-full"
        >
          <LazyImage
            src={primaryImage}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Discount Badge */}
        {product.discount > 0 && (
          <div className="absolute top-3 left-3 z-10">
            <span className="px-2.5 py-1 rounded-xl text-[11px] font-black bg-rose-500 text-white shadow-md shadow-rose-500/25">
              -{product.discount}%
            </span>
          </div>
        )}

        {/* Wishlist Button floating top-right */}
        <div className="absolute top-3 right-3 z-10">
          <WishlistButton product={product} size="md" />
        </div>

        {/* Hover Action Overlay */}
        {showQuickActions && (
          <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center gap-2 translate-y-2 group-hover:translate-y-0">
            <Button
              size="xs"
              variant="secondary"
              className="rounded-xl shadow-md bg-white/95 dark:bg-surface-900/95 text-surface-900 dark:text-white backdrop-blur-md"
              onClick={handleOpenQuickView}
              leftIcon={<Eye className="w-3.5 h-3.5" />}
            >
              Quick View
            </Button>
            {!isOutOfStock && (
              <Button
                size="xs"
                variant="primary"
                className="rounded-xl shadow-md shadow-brand-500/25"
                onClick={handleQuickAdd}
                leftIcon={<ShoppingCart className="w-3.5 h-3.5" />}
              >
                Add
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Body Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          {/* Brand & Category */}
          <div className="flex items-center justify-between text-xs text-surface-400">
            <span className="font-bold uppercase tracking-wider text-[10px] text-surface-500 truncate max-w-[120px]">
              {product.brand || 'GenCart'}
            </span>
            {product.category?.name && (
              <span className="text-[10px] font-medium bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 px-2 py-0.5 rounded-md truncate max-w-[110px]">
                {product.category.name}
              </span>
            )}
          </div>

          {/* Title */}
          <Link
            to={`/products/${product.slug || product._id}`}
            onClick={handleProductClick}
            className="block text-sm sm:text-base font-bold text-surface-900 dark:text-surface-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-2 leading-snug"
          >
            {product.title}
          </Link>

          {/* Rating */}
          <div className="flex items-center gap-1.5 pt-0.5">
            <div className="flex items-center text-amber-400">
              <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
              <span className="text-xs font-bold text-surface-700 dark:text-surface-200 ml-1">
                {product.ratings?.average ? product.ratings.average.toFixed(1) : '5.0'}
              </span>
            </div>
            <span className="text-[11px] text-surface-400">
              ({product.ratings?.count || 14})
            </span>
          </div>

          {/* Why Recommended Signal */}
          {(product.recommendationReason || product.why) && (
            <div className="relative group/why pt-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-brand-500/10 dark:bg-brand-500/15 border border-brand-500/20 dark:border-brand-500/30 text-brand-700 dark:text-brand-300 text-[11px] font-medium cursor-help max-w-full">
                <Sparkles className="w-3 h-3 text-brand-500 shrink-0" />
                <span className="truncate">{product.recommendationReason || product.why}</span>
              </div>
              {/* Tooltip */}
              <div className="absolute bottom-full left-0 mb-2 hidden group-hover/why:flex flex-col z-30 w-56 p-2.5 bg-surface-900 text-white rounded-xl shadow-2xl border border-surface-700 pointer-events-none text-left">
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-brand-400">
                  <Sparkles className="w-3 h-3" />
                  Why Recommended
                </div>
                <div className="text-xs text-surface-200 mt-1 leading-snug">
                  {product.recommendationReason || product.why}
                </div>
                {product.matchScore && (
                  <div className="mt-2 pt-1.5 border-t border-surface-800 flex items-center justify-between text-[10px] text-surface-400">
                    <span>Engine Affinity</span>
                    <span className="font-mono font-bold text-brand-400">
                      {(product.matchScore * 100).toFixed(0)}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Vendor & Stock Status */}
        <div className="pt-3 border-t border-surface-100 dark:border-surface-800/80 space-y-2">
          {product.vendorProfile && (
            <Link
              to={`/vendors/store/${product.vendorProfile.slug}`}
              className="flex items-center gap-1.5 text-[11px] text-surface-500 hover:text-brand-500 transition-colors truncate"
              onClick={(e) => e.stopPropagation()}
            >
              <Store className="w-3.5 h-3.5 shrink-0 text-brand-500" />
              <span className="truncate">
                Sold by <strong className="font-medium text-surface-700 dark:text-surface-300">{product.vendorProfile.storeName}</strong>
              </span>
            </Link>
          )}

          {/* Price and Stock Indicator */}
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg sm:text-xl font-black text-surface-900 dark:text-white">
                ${finalPrice.toFixed(2)}
              </span>
              {product.discount > 0 && (
                <span className="text-xs text-surface-400 line-through">
                  ${product.price.toFixed(2)}
                </span>
              )}
            </div>

            <div>
              {isOutOfStock ? (
                <Badge variant="danger" className="text-[10px]">
                  Sold Out
                </Badge>
              ) : isLowStock ? (
                <Badge variant="warning" dot className="text-[10px]">
                  Only {product.stock} left
                </Badge>
              ) : (
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <Check className="w-3 h-3" /> In Stock
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
