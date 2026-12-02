import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Store,
  Truck,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';

export function Cart() {
  const navigate = useNavigate();
  const toast = useToast();
  const { isAuthenticated } = useAuthStore();
  const {
    items,
    totalAmount,
    itemCount,
    isLoading,
    fetchCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCartStore();

  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const handleQuantityChange = async (productId, currentQty, delta, maxStock) => {
    const newQty = currentQty + delta;
    if (newQty < 1) {
      handleRemove(productId);
      return;
    }

    if (newQty > maxStock) {
      toast.warning(`Only ${maxStock} units currently available in stock.`, 'Stock Limit');
      return;
    }

    setUpdatingId(productId);
    const result = await updateQuantity(productId, newQty);
    setUpdatingId(null);

    if (!result.success) {
      toast.error(result.error, 'Could not update quantity');
    }
  };

  const handleRemove = async (productId) => {
    setUpdatingId(productId);
    const result = await removeFromCart(productId);
    setUpdatingId(null);
    if (result.success) {
      toast.info('Item removed from your cart.', 'Item Removed');
    } else {
      toast.error(result.error, 'Failed to remove');
    }
  };

  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear your entire cart?')) {
      await clearCart();
      toast.info('Your cart has been cleared.', 'Cart Cleared');
    }
  };

  // Group items by vendor store
  const vendorGroups = items.reduce((groups, item) => {
    const vendorName = item.product?.vendorProfile?.storeName || 'Verified Marketplace Vendor';
    const vendorSlug = item.product?.vendorProfile?.slug || '';
    if (!groups[vendorName]) {
      groups[vendorName] = {
        name: vendorName,
        slug: vendorSlug,
        items: [],
      };
    }
    groups[vendorName].items.push(item);
    return groups;
  }, {});

  // Shipping logic: free if over $100
  const freeShippingThreshold = 100;
  const shippingCost = totalAmount >= freeShippingThreshold || totalAmount === 0 ? 0 : 9.99;
  const estimatedTax = totalAmount > 0 ? totalAmount * 0.08 : 0;
  const orderFinalTotal = totalAmount + shippingCost + estimatedTax;
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - totalAmount);

  if (!isAuthenticated) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto shadow-inner">
          <ShoppingCart className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-surface-900 dark:text-white">
            Please Sign In to Access Your Cart
          </h1>
          <p className="text-surface-600 dark:text-surface-400 max-w-md mx-auto text-sm">
            Sign in to view your saved items, synchronize inventory across devices, and check out securely.
          </p>
        </div>
        <div className="flex justify-center gap-3">
          <Link to="/login">
            <Button variant="primary" size="lg">
              Sign In to Your Account
            </Button>
          </Link>
          <Link to="/products">
            <Button variant="secondary" size="lg">
              Browse Catalog
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-800 pb-5">
        <div>
          <h1 className="text-3xl font-black text-surface-900 dark:text-white flex items-center gap-3">
            <ShoppingCart className="w-8 h-8 text-brand-500" />
            Shopping Cart
            {itemCount > 0 && (
              <span className="text-sm font-semibold px-2.5 py-0.5 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </span>
            )}
          </h1>
          <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">
            Split across vendors with individual fulfillment and atomic inventory verification.
          </p>
        </div>

        {items.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearCart}
            className="text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 self-start sm:self-auto"
            leftIcon={<Trash2 className="w-4 h-4" />}
          >
            Clear Cart
          </Button>
        )}
      </div>

      {isLoading && items.length === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-36 w-full rounded-2xl" />
            <Skeleton className="h-36 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      ) : items.length === 0 ? (
        /* Empty Cart State */
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16 px-4 bg-surface-50/50 dark:bg-surface-900/30 rounded-3xl border border-dashed border-surface-200 dark:border-surface-800 space-y-5"
        >
          <div className="w-20 h-20 rounded-3xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center mx-auto text-surface-400">
            <ShoppingCart className="w-10 h-10" />
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-surface-900 dark:text-white">
              Your shopping cart is empty
            </h3>
            <p className="text-surface-500 dark:text-surface-400 text-sm max-w-sm mx-auto">
              Explore our curated marketplace of AI products and multi-vendor tech gear.
            </p>
          </div>
          <Link to="/products" className="inline-block pt-2">
            <Button
              variant="primary"
              size="lg"
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              Start Shopping Now
            </Button>
          </Link>
        </motion.div>
      ) : (
        /* Active Cart Layout */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Items partitioned by Vendor */}
          <div className="lg:col-span-2 space-y-6">
            {/* Free Shipping Alert Bar */}
            <div className="bg-gradient-to-r from-brand-50 to-emerald-50 dark:from-brand-950/30 dark:to-emerald-950/30 border border-brand-200 dark:border-brand-900/50 rounded-2xl p-4 flex items-center gap-3 text-sm">
              <Truck className="w-5 h-5 text-brand-600 dark:text-brand-400 shrink-0" />
              <div className="flex-1">
                {amountToFreeShipping > 0 ? (
                  <p className="text-surface-800 dark:text-surface-200">
                    Add{' '}
                    <strong className="text-brand-600 dark:text-brand-400">
                      ${amountToFreeShipping.toFixed(2)}
                    </strong>{' '}
                    more to your order for <span className="font-semibold text-emerald-600 dark:text-emerald-400">FREE Express Delivery</span>!
                  </p>
                ) : (
                  <p className="text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> You have qualified for FREE Express Delivery!
                  </p>
                )}
                {/* Progress bar */}
                <div className="w-full h-1.5 bg-surface-200 dark:bg-surface-800 rounded-full mt-2 overflow-hidden">
                  <div
                    className="h-full bg-brand-500 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (totalAmount / freeShippingThreshold) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Vendor Groups */}
            <AnimatePresence>
              {Object.entries(vendorGroups).map(([vendorName, group]) => (
                <motion.div
                  key={vendorName}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 rounded-2xl overflow-hidden shadow-sm"
                >
                  {/* Vendor Store Header */}
                  <div className="bg-surface-50/80 dark:bg-surface-800/40 px-5 py-3 border-b border-surface-100 dark:border-surface-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Store className="w-4 h-4 text-brand-500" />
                      <span className="font-semibold text-surface-900 dark:text-white">
                        {vendorName}
                      </span>
                      <Badge variant="brand" className="text-[10px] px-1.5 py-0">
                        Vendor Store
                      </Badge>
                    </div>
                    {group.slug && (
                      <Link
                        to={`/vendors/${group.slug}`}
                        className="text-brand-600 dark:text-brand-400 hover:underline"
                      >
                        Visit Storefront →
                      </Link>
                    )}
                  </div>

                  {/* Group Items */}
                  <div className="divide-y divide-surface-100 dark:divide-surface-800">
                    {group.items.map((item) => {
                      const prod = item.product || {};
                      const isUpdating = updatingId === prod._id;
                      const image = prod.images?.[0]?.url || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=300';
                      const price = prod.finalPrice || prod.price || item.price;
                      const originalPrice = prod.price;
                      const hasDiscount = prod.discount > 0;

                      return (
                        <div
                          key={prod._id || item._id}
                          className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                        >
                          {/* Image & Title */}
                          <div className="flex items-center gap-4 flex-1">
                            <img
                              src={image}
                              alt={prod.title}
                              className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover bg-surface-100 dark:bg-surface-800 shrink-0 border border-surface-200 dark:border-surface-800"
                            />
                            <div className="space-y-1">
                              <Link
                                to={`/products/${prod.slug || prod._id}`}
                                className="font-bold text-sm sm:text-base text-surface-900 dark:text-white hover:text-brand-600 dark:hover:text-brand-400 transition-colors line-clamp-1"
                              >
                                {prod.title}
                              </Link>
                              <div className="flex items-center gap-2 text-xs text-surface-500">
                                {prod.brand && <span>Brand: {prod.brand}</span>}
                                {prod.stock <= 5 && (
                                  <span className="text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1">
                                    <AlertCircle className="w-3 h-3" /> Only {prod.stock} left
                                  </span>
                                )}
                              </div>
                              <div className="flex items-baseline gap-2 pt-0.5">
                                <span className="font-extrabold text-base text-brand-600 dark:text-brand-400">
                                  ${price.toFixed(2)}
                                </span>
                                {hasDiscount && (
                                  <span className="text-xs text-surface-400 line-through">
                                    ${originalPrice.toFixed(2)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Stepper & Actions */}
                          <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-surface-100 dark:border-surface-800">
                            {/* Quantity Stepper */}
                            <div className="flex items-center border border-surface-200 dark:border-surface-700 rounded-xl bg-surface-50 dark:bg-surface-800 p-0.5">
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() =>
                                  handleQuantityChange(prod._id, item.quantity, -1, prod.stock)
                                }
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-surface-600 dark:text-surface-300 hover:bg-white dark:hover:bg-surface-700 disabled:opacity-50 transition-colors"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-10 text-center font-bold text-sm text-surface-900 dark:text-white">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                disabled={isUpdating || item.quantity >= prod.stock}
                                onClick={() =>
                                  handleQuantityChange(prod._id, item.quantity, 1, prod.stock)
                                }
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-surface-600 dark:text-surface-300 hover:bg-white dark:hover:bg-surface-700 disabled:opacity-50 transition-colors"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Item Subtotal */}
                            <div className="text-right min-w-[70px]">
                              <div className="text-xs text-surface-400">Total</div>
                              <div className="font-black text-sm sm:text-base text-surface-900 dark:text-white">
                                ${(price * item.quantity).toFixed(2)}
                              </div>
                            </div>

                            {/* Delete button */}
                            <button
                              type="button"
                              onClick={() => handleRemove(prod._id)}
                              className="p-2 text-surface-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors"
                              title="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Back to Catalog */}
            <div className="pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 dark:text-brand-400 hover:underline"
              >
                <ArrowLeft className="w-4 h-4" /> Continue browsing products
              </Link>
            </div>
          </div>

          {/* Sticky Order Summary Sidebar */}
          <div className="lg:sticky lg:top-24">
            <Card className="border border-surface-200 dark:border-surface-800 shadow-lg">
              <CardHeader className="border-b border-surface-100 dark:border-surface-800 pb-4">
                <CardTitle className="text-lg font-black text-surface-900 dark:text-white flex items-center justify-between">
                  <span>Order Summary</span>
                  <span className="text-xs font-normal text-surface-500">
                    {Object.keys(vendorGroups).length} Vendor(s)
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-5 text-sm">
                <div className="flex justify-between text-surface-600 dark:text-surface-400">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-surface-900 dark:text-white">
                    ${totalAmount.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between text-surface-600 dark:text-surface-400">
                  <span>Estimated Shipping</span>
                  {shippingCost === 0 ? (
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      FREE
                    </span>
                  ) : (
                    <span className="font-semibold text-surface-900 dark:text-white">
                      ${shippingCost.toFixed(2)}
                    </span>
                  )}
                </div>

                <div className="flex justify-between text-surface-600 dark:text-surface-400">
                  <span>Estimated Sales Tax (8%)</span>
                  <span className="font-semibold text-surface-900 dark:text-white">
                    ${estimatedTax.toFixed(2)}
                  </span>
                </div>

                <div className="border-t border-surface-200 dark:border-surface-800 pt-4 flex justify-between items-baseline font-black text-surface-900 dark:text-white">
                  <span className="text-base">Estimated Total</span>
                  <span className="text-2xl text-brand-600 dark:text-brand-400">
                    ${orderFinalTotal.toFixed(2)}
                  </span>
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  className="w-full mt-4 font-bold shadow-lg shadow-brand-500/20"
                  onClick={() => navigate('/checkout')}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Proceed to Secure Checkout
                </Button>

                <div className="space-y-2 pt-4 border-t border-surface-100 dark:border-surface-800 text-xs text-surface-500">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-brand-500 shrink-0" />
                    <span>256-Bit SSL End-to-End Encryption</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Store className="w-4 h-4 text-brand-500 shrink-0" />
                    <span>Direct multi-vendor order routing</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-brand-500 shrink-0" />
                    <span>Live carrier shipment tracking</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;
