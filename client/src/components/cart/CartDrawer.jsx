import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  X,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '../../store/uiStore';
import { useCartStore } from '../../store/cartStore';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';

export function CartDrawer() {
  const { isCartDrawerOpen, closeCartDrawer } = useUIStore();
  const { items, totalAmount, itemCount, updateQuantity, removeFromCart, isLoading } = useCartStore();
  const toast = useToast();
  const navigate = useNavigate();

  const [updatingId, setUpdatingId] = useState(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeCartDrawer();
    };
    if (isCartDrawerOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isCartDrawerOpen, closeCartDrawer]);

  const handleUpdateQuantity = async (productId, newQty) => {
    setUpdatingId(productId);
    try {
      if (newQty <= 0) {
        await removeFromCart(productId);
      } else {
        await updateQuantity(productId, newQty);
      }
    } catch {
      toast.error('Failed to update cart item quantity');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemove = async (productId, title) => {
    setUpdatingId(productId);
    try {
      await removeFromCart(productId);
      toast.info(`Removed "${title}" from your cart.`);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCheckoutClick = () => {
    closeCartDrawer();
    navigate('/checkout');
  };

  const freeShippingThreshold = 100;
  const progressPercent = Math.min(100, Math.round((totalAmount / freeShippingThreshold) * 100));
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - totalAmount);

  return (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCartDrawer}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="w-screen max-w-md bg-white dark:bg-surface-900 shadow-2xl flex flex-col border-l border-surface-200 dark:border-surface-800"
            >
              {/* Drawer Header */}
              <div className="p-5 border-b border-surface-200 dark:border-surface-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                    <ShoppingCart className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-surface-900 dark:text-white">
                      Your Shopping Cart
                    </h2>
                    <p className="text-xs text-surface-400">
                      {itemCount} {itemCount === 1 ? 'item' : 'items'} ready for checkout
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeCartDrawer}
                  className="p-2 rounded-xl text-surface-400 hover:text-surface-900 dark:hover:text-white hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
                  aria-label="Close cart drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Free Shipping Progress Bar */}
              <div className="px-5 py-3 bg-brand-50/60 dark:bg-brand-950/30 border-b border-brand-100 dark:border-brand-900/40">
                <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
                  <span className="flex items-center gap-1.5 text-brand-700 dark:text-brand-300">
                    <Truck className="w-3.5 h-3.5" />
                    {amountToFreeShipping === 0 ? (
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        Unlocked Free Express Shipping!
                      </span>
                    ) : (
                      <span>
                        Add <strong className="font-bold">${amountToFreeShipping.toFixed(2)}</strong> for Free Shipping
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-brand-600 dark:text-brand-400">
                    {progressPercent}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-brand-200/50 dark:bg-brand-900/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-500 to-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                    <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center text-surface-400">
                      <ShoppingBag className="w-8 h-8 opacity-60" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-surface-900 dark:text-white">
                        Your cart is empty
                      </h3>
                      <p className="text-xs text-surface-400 max-w-xs mt-1">
                        Explore our curated catalog of AI products and multi-vendor collections.
                      </p>
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        closeCartDrawer();
                        navigate('/products');
                      }}
                      className="rounded-xl shadow-md"
                    >
                      Start Shopping
                    </Button>
                  </div>
                ) : (
                  items.map((item) => {
                    const product = item.product || {};
                    const primaryImg =
                      product.images?.find((img) => img.isPrimary)?.url ||
                      product.images?.[0]?.url ||
                      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800';

                    const isUpdating = updatingId === product._id;

                    return (
                      <div
                        key={item._id || product._id}
                        className="flex gap-3.5 p-3 rounded-2xl bg-surface-50/70 dark:bg-surface-800/40 border border-surface-200/70 dark:border-surface-700/60 transition-all hover:border-surface-300 dark:hover:border-surface-600"
                      >
                        {/* Thumbnail */}
                        <Link
                          to={`/products/${product.slug || product._id}`}
                          onClick={closeCartDrawer}
                          className="w-16 h-16 rounded-xl overflow-hidden bg-surface-100 dark:bg-surface-700 shrink-0 border border-surface-200 dark:border-surface-700"
                        >
                          <img
                            src={primaryImg}
                            alt={product.title}
                            className="w-full h-full object-cover"
                          />
                        </Link>

                        {/* Details */}
                        <div className="flex-1 flex flex-col justify-between min-w-0">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/products/${product.slug || product._id}`}
                                onClick={closeCartDrawer}
                                className="text-xs font-bold text-surface-900 dark:text-surface-100 hover:text-brand-500 transition-colors line-clamp-1 leading-snug"
                              >
                                {product.title || 'Product'}
                              </Link>
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => handleRemove(product._id, product.title)}
                                className="text-surface-400 hover:text-rose-500 transition-colors p-0.5"
                                title="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {item.vendor && (
                              <p className="text-[10px] text-surface-400 truncate mt-0.5">
                                Sold by {item.vendor.storeName || 'Merchant'}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center justify-between mt-2">
                            {/* Quantity Adjuster */}
                            <div className="flex items-center border border-surface-200 dark:border-surface-700 rounded-lg bg-white dark:bg-surface-900 p-0.5">
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => handleUpdateQuantity(product._id, item.quantity - 1)}
                                className="w-6 h-6 rounded flex items-center justify-center text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 disabled:opacity-30"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-7 text-center font-bold text-xs text-surface-900 dark:text-white">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                disabled={isUpdating || item.quantity >= (product.stock || 999)}
                                onClick={() => handleUpdateQuantity(product._id, item.quantity + 1)}
                                className="w-6 h-6 rounded flex items-center justify-center text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 disabled:opacity-30"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            {/* Price */}
                            <div className="text-right">
                              <span className="text-xs font-black text-surface-900 dark:text-white">
                                ${(item.price * item.quantity).toFixed(2)}
                              </span>
                              {item.quantity > 1 && (
                                <p className="text-[10px] text-surface-400">
                                  ${item.price.toFixed(2)} ea
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Drawer Footer */}
              {items.length > 0 && (
                <div className="p-5 border-t border-surface-200 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-950/50 space-y-3.5">
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-surface-500">
                      <span>Subtotal</span>
                      <span className="font-bold text-surface-900 dark:text-white">
                        ${totalAmount.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-surface-500">
                      <span>Shipping</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        {amountToFreeShipping === 0 ? 'FREE' : 'Calculated at checkout'}
                      </span>
                    </div>
                    <div className="border-t border-surface-200 dark:border-surface-800 pt-2 flex justify-between text-sm font-black text-surface-900 dark:text-white">
                      <span>Estimated Total</span>
                      <span className="text-brand-600 dark:text-brand-400">
                        ${totalAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <Button
                      variant="outline"
                      size="md"
                      onClick={() => {
                        closeCartDrawer();
                        navigate('/cart');
                      }}
                      className="rounded-xl w-full"
                    >
                      View Cart
                    </Button>
                    <Button
                      variant="primary"
                      size="md"
                      onClick={handleCheckoutClick}
                      className="rounded-xl w-full shadow-lg shadow-brand-500/25"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      Checkout
                    </Button>
                  </div>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-surface-400">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>256-bit Encrypted Checkout • Stripe Powered</span>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default CartDrawer;
