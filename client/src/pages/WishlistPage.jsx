import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  ShoppingCart,
  Trash2,
  ArrowRight,
  Package,
  ShoppingBag,
  Sparkles,
  Check,
} from 'lucide-react';
import { useWishlistStore } from '../store/wishlistStore';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProductCard } from '../components/products/ProductCard';

export function WishlistPage() {
  const { items, clearWishlist, removeFromWishlist } = useWishlistStore();
  const { addToCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const toast = useToast();
  const navigate = useNavigate();

  const handleMoveAllToCart = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to add items to your cart.', 'Sign In Required');
      navigate('/login');
      return;
    }

    const availableItems = items.filter((p) => p.stock > 0);
    if (availableItems.length === 0) {
      toast.warning('No available items in stock to add.', 'Out of Stock');
      return;
    }

    let successCount = 0;
    for (const item of availableItems) {
      const res = await addToCart(item._id, 1);
      if (res.success) successCount++;
    }

    toast.success(`Moved ${successCount} items from wishlist to your cart!`, 'Cart Updated');
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 space-y-8 w-full flex-1">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 dark:border-surface-800 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-500 border border-rose-200 dark:border-rose-800/80 flex items-center justify-center">
              <Heart className="w-5 h-5 fill-rose-500" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-surface-900 dark:text-white">
                Saved Wishlist
              </h1>
              <p className="text-sm text-surface-400">
                {items.length} {items.length === 1 ? 'item' : 'items'} saved for later
              </p>
            </div>
          </div>
        </div>

        {items.length > 0 && (
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={clearWishlist}
              leftIcon={<Trash2 className="w-4 h-4 text-surface-400" />}
            >
              Clear All
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleMoveAllToCart}
              className="shadow-md shadow-brand-500/20"
              leftIcon={<ShoppingCart className="w-4 h-4" />}
            >
              Move All to Cart
            </Button>
          </div>
        )}
      </div>

      {/* Wishlist Items Grid or Empty State */}
      {items.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center space-y-5">
          <div className="w-20 h-20 rounded-3xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 border border-rose-100 dark:border-rose-900/60 flex items-center justify-center">
            <Heart className="w-10 h-10 stroke-rose-400 opacity-80" />
          </div>
          <div className="space-y-1.5 max-w-sm">
            <h2 className="text-xl font-bold text-surface-900 dark:text-white">
              Your wishlist is empty
            </h2>
            <p className="text-xs sm:text-sm text-surface-400 leading-relaxed">
              Found something you love? Tap the heart icon on any product to save it here for later.
            </p>
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/products')}
            className="rounded-2xl shadow-lg shadow-brand-500/25"
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Explore Catalog
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-6">
          {items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default WishlistPage;
