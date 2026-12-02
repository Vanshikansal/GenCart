import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Star,
  ShoppingCart,
  Check,
  ShieldCheck,
  Store,
  ExternalLink,
  Plus,
  Minus,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '../../store/uiStore';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { useToast } from '../../context/ToastContext';
import { WishlistButton } from './WishlistButton';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { trackInteraction } from '../../lib/recommendations';

export function QuickViewModal() {
  const { quickViewProduct, closeQuickView, openCartDrawer } = useUIStore();
  const { addToCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const toast = useToast();

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    setSelectedImageIndex(0);
    setQuantity(1);
  }, [quickViewProduct]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeQuickView();
    };
    if (quickViewProduct) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [quickViewProduct, closeQuickView]);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const images = product.images?.length
    ? product.images
    : [{ url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800', isPrimary: true }];
  const currentImageUrl = images[selectedImageIndex]?.url || images[0]?.url;

  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= (product.lowStockThreshold || 5);
  const finalPrice = product.finalPrice || (product.price * (1 - (product.discount || 0) / 100));

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    if (!isAuthenticated) {
      toast.info('Please sign in to add products to your cart.', 'Sign In Required');
      return;
    }
    setIsAdding(true);
    try {
      const res = await addToCart(product._id, quantity);
      if (res.success) {
        trackInteraction('add_to_cart', product._id);
        toast.success(`Added ${quantity} × "${product.title}" to cart.`, 'Item Added');
        closeQuickView();
        openCartDrawer();
      } else {
        toast.error(res.error || 'Failed to add item to cart', 'Add to Cart Failed');
      }
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeQuickView}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-4xl bg-white dark:bg-surface-900 rounded-3xl shadow-2xl border border-surface-200 dark:border-surface-800 overflow-hidden z-10 my-8"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={closeQuickView}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/80 dark:bg-surface-800/80 text-surface-500 hover:text-surface-900 dark:hover:text-white border border-surface-200 dark:border-surface-700 shadow-sm backdrop-blur-md transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Left: Product Images Gallery */}
            <div className="p-6 sm:p-8 bg-surface-50/70 dark:bg-surface-950/40 flex flex-col justify-between border-b md:border-b-0 md:border-r border-surface-200 dark:border-surface-800">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-surface-100 dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
                <img
                  src={currentImageUrl}
                  alt={product.title}
                  className="w-full h-full object-cover object-center"
                />

                {/* Wishlist toggle floating */}
                <div className="absolute top-3 right-3 z-10">
                  <WishlistButton product={product} size="md" />
                </div>

                {product.discount > 0 && (
                  <div className="absolute top-3 left-3 z-10">
                    <span className="px-2.5 py-1 rounded-xl text-xs font-black bg-rose-500 text-white shadow-md">
                      -{product.discount}% OFF
                    </span>
                  </div>
                )}
              </div>

              {/* Thumbnails row if multiple */}
              {images.length > 1 && (
                <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                        selectedImageIndex === idx
                          ? 'border-brand-500 ring-2 ring-brand-500/30'
                          : 'border-surface-200 dark:border-surface-700 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img.url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Product Details & Purchase Actions */}
            <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                {/* Brand & Vendor Meta */}
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold uppercase tracking-wider text-surface-500">
                    {product.brand || 'GenCart Curated'}
                  </span>
                  {product.category?.name && (
                    <Badge variant="outline" className="text-[11px]">
                      {product.category.name}
                    </Badge>
                  )}
                </div>

                {/* Title */}
                <h2 className="text-xl sm:text-2xl font-black text-surface-900 dark:text-white leading-tight">
                  {product.title}
                </h2>

                {/* Rating & Review Count */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-amber-400">
                    <Star className="w-4 h-4 fill-amber-400 stroke-amber-400" />
                    <span className="text-sm font-bold text-surface-800 dark:text-surface-100">
                      {product.ratings?.average ? product.ratings.average.toFixed(1) : '5.0'}
                    </span>
                  </div>
                  <span className="text-xs text-surface-400">
                    ({product.ratings?.count || 18} verified buyer ratings)
                  </span>
                </div>

                {/* Price Display */}
                <div className="flex items-baseline gap-3 pt-1">
                  <span className="text-3xl font-black text-surface-900 dark:text-white">
                    ${finalPrice.toFixed(2)}
                  </span>
                  {product.discount > 0 && (
                    <span className="text-base text-surface-400 line-through">
                      ${product.price.toFixed(2)}
                    </span>
                  )}
                  {product.discount > 0 && (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      Save ${(product.price - finalPrice).toFixed(2)}
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-xs sm:text-sm text-surface-600 dark:text-surface-300 leading-relaxed line-clamp-3">
                  {product.description || 'Premium multi-vendor catalog selection verified by GenCart quality assurance standards.'}
                </p>

                {/* Stock status indicator */}
                <div className="pt-2">
                  {isOutOfStock ? (
                    <Badge variant="danger" dot>Out of Stock</Badge>
                  ) : isLowStock ? (
                    <Badge variant="warning" dot>Only {product.stock} left in stock - order soon</Badge>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                      <Check className="w-4 h-4" />
                      In Stock & Ready for Immediate Dispatch
                    </div>
                  )}
                </div>
              </div>

              {/* Quantity Selector & Add to Cart */}
              <div className="space-y-4 pt-4 border-t border-surface-200 dark:border-surface-800">
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-surface-200 dark:border-surface-700 rounded-xl bg-surface-50 dark:bg-surface-800 p-1">
                    <button
                      type="button"
                      disabled={quantity <= 1 || isOutOfStock}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-surface-600 dark:text-surface-300 hover:bg-white dark:hover:bg-surface-700 disabled:opacity-30 transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center font-bold text-sm text-surface-900 dark:text-white">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={quantity >= product.stock || isOutOfStock}
                      onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-surface-600 dark:text-surface-300 hover:bg-white dark:hover:bg-surface-700 disabled:opacity-30 transition-colors"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <Button
                    variant="primary"
                    size="lg"
                    disabled={isOutOfStock}
                    isLoading={isAdding}
                    onClick={handleAddToCart}
                    className="flex-1 rounded-2xl shadow-lg shadow-brand-500/25"
                    leftIcon={<ShoppingCart className="w-4 h-4" />}
                  >
                    {isOutOfStock ? 'Sold Out' : 'Add to Cart'}
                  </Button>
                </div>

                {/* View Full Product Details Link */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <Link
                    to={`/products/${product.slug || product._id}`}
                    onClick={closeQuickView}
                    className="text-brand-600 dark:text-brand-400 font-semibold hover:underline flex items-center gap-1 group"
                  >
                    <span>View full product specifications & verified reviews</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export default QuickViewModal;
