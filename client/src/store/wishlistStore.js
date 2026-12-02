import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [],

      toggleWishlist: (product) => {
        const { items } = get();
        const exists = items.some((item) => item._id === product._id);
        if (exists) {
          set({ items: items.filter((item) => item._id !== product._id) });
          return false; // Removed
        } else {
          set({
            items: [
              {
                _id: product._id,
                title: product.title,
                slug: product.slug,
                price: product.price,
                discount: product.discount || 0,
                finalPrice: product.finalPrice || (product.price * (1 - (product.discount || 0) / 100)),
                brand: product.brand,
                stock: product.stock,
                images: product.images || [],
                category: product.category,
                vendorProfile: product.vendorProfile,
                ratings: product.ratings,
                addedAt: new Date().toISOString(),
              },
              ...items,
            ],
          });
          return true; // Added
        }
      },

      isInWishlist: (productId) => {
        return get().items.some((item) => item._id === productId);
      },

      removeFromWishlist: (productId) => {
        set({ items: get().items.filter((item) => item._id !== productId) });
      },

      clearWishlist: () => {
        set({ items: [] });
      },
    }),
    {
      name: 'gencart_wishlist_storage',
    }
  )
);

export default useWishlistStore;
