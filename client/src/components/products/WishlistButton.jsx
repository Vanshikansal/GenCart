import React from 'react';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { useWishlistStore } from '../../store/wishlistStore';
import { useToast } from '../../context/ToastContext';

export function WishlistButton({ product, className = '', size = 'md' }) {
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const toast = useToast();
  const active = isInWishlist(product?._id);

  const sizeClasses = {
    sm: 'w-7 h-7 p-1.5',
    md: 'w-9 h-9 p-2',
    lg: 'w-11 h-11 p-2.5',
  };

  const iconSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product) return;
    const added = toggleWishlist(product);
    if (added) {
      toast.success(`"${product.title}" saved to your wishlist.`, 'Saved to Wishlist');
    } else {
      toast.info(`"${product.title}" removed from wishlist.`, 'Removed');
    }
  };

  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.88 }}
      onClick={handleClick}
      aria-label={active ? 'Remove from wishlist' : 'Save to wishlist'}
      className={`rounded-full flex items-center justify-center transition-colors shadow-sm backdrop-blur-md ${
        active
          ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-500 border border-rose-200 dark:border-rose-800'
          : 'bg-white/90 dark:bg-surface-900/90 text-surface-500 hover:text-rose-500 hover:bg-white dark:hover:bg-surface-900 border border-surface-200/80 dark:border-surface-700/80'
      } ${sizeClasses[size] || sizeClasses.md} ${className}`}
    >
      <Heart
        className={`${iconSizes[size] || iconSizes.md} transition-all duration-200 ${
          active ? 'fill-rose-500 stroke-rose-500' : 'stroke-current'
        }`}
      />
    </motion.button>
  );
}

export default WishlistButton;
