import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useRecentlyViewedStore = create(
  persist(
    (set, get) => ({
      recentProducts: [],

      addRecentProduct: (product) => {
        if (!product || !product._id) return;
        const current = get().recentProducts.filter((p) => p._id !== product._id);
        const simplified = {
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
          viewedAt: new Date().toISOString(),
        };

        set({
          recentProducts: [simplified, ...current].slice(0, 8),
        });
      },

      clearRecent: () => {
        set({ recentProducts: [] });
      },
    }),
    {
      name: 'gencart_recently_viewed_storage',
    }
  )
);

export default useRecentlyViewedStore;
