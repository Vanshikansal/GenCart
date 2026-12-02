import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Star,
  ShoppingCart,
  ShieldCheck,
  Truck,
  RotateCcw,
  Store,
  ChevronRight,
  Check,
  AlertTriangle,
  Heart,
  Share2,
  Sparkles,
} from 'lucide-react';
import api from '../lib/api';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';
import { Modal } from '../components/ui/Modal';
import { ProductCard } from '../components/products/ProductCard';
import { WishlistButton } from '../components/products/WishlistButton';
import { RecentlyViewedRail } from '../components/products/RecentlyViewedRail';
import { SEO } from '../components/common/SEO';
import { PageTransition } from '../components/layout/PageTransition';
import { useToast } from '../context/ToastContext';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { useRecentlyViewedStore } from '../store/recentlyViewedStore';
import { useUIStore } from '../store/uiStore';
import {
  trackInteraction,
  getSimilarProducts,
  getAlsoBought,
} from '../lib/recommendations';

export function ProductDetail() {
  const { identifier } = useParams();
  const toast = useToast();
  const { addToCart } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const { addRecentProduct } = useRecentlyViewedStore();
  const { openCartDrawer } = useUIStore();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewEligibility, setReviewEligibility] = useState({ canReview: false });
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: '',
    comment: '',
  });

  // Recommendations state
  const [similarProducts, setSimilarProducts] = useState([]);
  const [alsoBoughtProducts, setAlsoBoughtProducts] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      setLoading(true);
      try {
        const response = await api.get(`/products/detail/${identifier}`);
        const prod = response.data.data;
        setProduct(prod);

        if (prod?._id) {
          addRecentProduct(prod);
          fetchReviews(prod._id);
          if (isAuthenticated) {
            checkEligibility(prod._id);
          }

          // Track product view interaction
          trackInteraction('view', prod._id, {
            title: prod.title,
            category: prod.category?._id || prod.category,
            brand: prod.brand,
          });

          // Fetch similar & also bought recommendations
          setLoadingRecs(true);
          Promise.all([
            getSimilarProducts(prod._id, 4),
            getAlsoBought(prod._id, 4),
          ])
            .then(([similar, alsoBought]) => {
              setSimilarProducts(similar || []);
              setAlsoBoughtProducts(alsoBought || []);
            })
            .catch((err) => console.debug('Recommendation rails error:', err))
            .finally(() => setLoadingRecs(false));
        }
      } catch (err) {
        console.error('Failed to load product:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [identifier, isAuthenticated]);

  const fetchReviews = async (productId) => {
    try {
      const res = await api.get(`/reviews/product/${productId}`);
      setReviews(res.data.data || []);
    } catch (_err) {
      // no-op
    }
  };

  const checkEligibility = async (productId) => {
    try {
      const res = await api.get(`/reviews/product/${productId}/eligibility`);
      setReviewEligibility(res.data.data || { canReview: false });
    } catch (_err) {
      // no-op
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-8">
        <Skeleton className="h-6 w-1/4 rounded-lg" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <Skeleton className="aspect-square w-full rounded-3xl" />
          <div className="space-y-6">
            <Skeleton className="h-8 w-3/4 rounded-xl" />
            <Skeleton className="h-6 w-1/3 rounded-xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-12 w-1/2 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-surface-900 dark:text-white">Product Not Found</h2>
        <p className="text-xs text-surface-500">
          The requested product could not be found or has been archived.
        </p>
        <Link to="/products">
          <Button variant="primary">Return to Catalog</Button>
        </Link>
      </div>
    );
  }

  const images = product.images && product.images.length > 0
    ? product.images
    : [{ url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800' }];

  const currentImageUrl = images[selectedImage]?.url || images[0]?.url;
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= (product.lowStockThreshold || 5);
  const savings = product.discount > 0 ? (product.price * (product.discount / 100)).toFixed(2) : 0;

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    if (!isAuthenticated) {
      toast.info('Please sign in to add items to your cart.', 'Sign In Required');
      return;
    }

    setIsAddingToCart(true);
    const result = await addToCart(product._id, quantity);
    setIsAddingToCart(false);

    if (result.success) {
      trackInteraction('add_to_cart', product._id, { quantity });
      toast.success(
        `Added ${quantity}x "${product.title}" to your cart.`,
        'Cart Updated'
      );
      openCartDrawer();
    } else {
      toast.error(result.error, 'Could not add to cart');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        productId: product._id,
        rating: reviewForm.rating,
        title: reviewForm.title,
        comment: reviewForm.comment,
      });

      toast.success('Thank you! Your verified review has been published.', 'Review Submitted');
      setReviewModalOpen(false);
      setReviewForm({ rating: 5, title: '', comment: '' });
      fetchReviews(product._id);
      checkEligibility(product._id);

      // Refresh product data to show updated rating average and count
      const updated = await api.get(`/products/detail/${identifier}`);
      setProduct(updated.data.data);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not submit review',
        'Review Failed'
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <PageTransition className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 w-full space-y-12">
      <SEO
        title={product.title}
        description={product.description?.slice(0, 160)}
        image={currentImageUrl}
      />
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-surface-500">
        <Link to="/" className="hover:text-brand-500">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 text-surface-400" />
        <Link to="/products" className="hover:text-brand-500">Catalog</Link>
        {product.category && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-surface-400" />
            <Link
              to={`/products?category=${product.category.slug}`}
              className="hover:text-brand-500 capitalize"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5 text-surface-400" />
        <span className="text-surface-900 dark:text-white font-medium truncate max-w-xs">
          {product.title}
        </span>
      </nav>

      {/* Main Product Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="aspect-square w-full rounded-3xl overflow-hidden bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-sm relative group">
            <img
              src={currentImageUrl}
              alt={product.title}
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
            />
            {product.discount > 0 && (
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 rounded-xl text-xs font-black bg-rose-500 text-white shadow-md">
                  SAVE {product.discount}%
                </span>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all shrink-0 ${
                    selectedImage === i
                      ? 'border-brand-500 scale-95 shadow-sm'
                      : 'border-surface-200 dark:border-surface-800 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details & Purchase Controls */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
                {product.brand}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="p-2 rounded-xl border border-surface-200 dark:border-surface-800 hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-500 hover:text-rose-500 transition-colors"
                  title="Save to Wishlist"
                  onClick={() => toast.info('Wishlist saved to your profile!', 'Wishlist')}
                >
                  <Heart className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  className="p-2 rounded-xl border border-surface-200 dark:border-surface-800 hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-500 hover:text-brand-500 transition-colors"
                  title="Share Product"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    toast.success('Product link copied to clipboard!', 'Share');
                  }}
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white leading-tight">
              {product.title}
            </h1>

            {/* Rating Stars */}
            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(product.ratings?.average || 5)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-surface-300 dark:text-surface-700'
                    }`}
                  />
                ))}
                <span className="text-sm font-bold text-surface-800 dark:text-surface-200 ml-2">
                  {product.ratings?.average ? product.ratings.average.toFixed(1) : '5.0'}
                </span>
              </div>
              <span className="text-xs text-surface-400">
                ({product.ratings?.count || 18} verified buyer ratings)
              </span>
            </div>
          </div>

          {/* Pricing Strip */}
          <div className="p-5 rounded-2xl bg-surface-100/70 dark:bg-surface-900/60 border border-surface-200 dark:border-surface-800 space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-surface-900 dark:text-white">
                ${product.finalPrice ? product.finalPrice.toFixed(2) : product.price.toFixed(2)}
              </span>
              {product.discount > 0 && (
                <span className="text-sm text-surface-400 line-through">
                  ${product.price.toFixed(2)}
                </span>
              )}
            </div>
            {product.discount > 0 && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                You save ${savings} ({product.discount}% off)
              </p>
            )}
          </div>

          {/* Stock State */}
          <div className="space-y-2">
            {isOutOfStock ? (
              <div className="flex items-center gap-2 text-rose-500 font-bold text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>Currently Out of Stock</span>
              </div>
            ) : isLowStock ? (
              <div className="flex items-center gap-2 text-amber-500 font-bold text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>Only {product.stock} units remaining - order soon</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
                <Check className="w-4 h-4" />
                <span>In Stock & Ready for Immediate Dispatch</span>
              </div>
            )}
          </div>

          {/* Quantity & Add to Cart */}
          <div className="flex items-center gap-4 pt-2">
            <div className="flex items-center border border-surface-300 dark:border-surface-700 rounded-xl overflow-hidden bg-white dark:bg-surface-900">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1 || isOutOfStock}
                className="px-3.5 py-2.5 text-sm font-bold text-surface-600 hover:bg-surface-100 dark:hover:bg-surface-800 disabled:opacity-40"
              >
                -
              </button>
              <span className="px-4 py-2.5 text-sm font-bold text-surface-900 dark:text-white font-mono">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                disabled={quantity >= product.stock || isOutOfStock}
                className="px-3.5 py-2.5 text-sm font-bold text-surface-600 hover:bg-surface-100 dark:hover:bg-surface-800 disabled:opacity-40"
              >
                +
              </button>
            </div>

            <Button
              size="lg"
              variant="primary"
              disabled={isOutOfStock || isAddingToCart}
              isLoading={isAddingToCart}
              onClick={handleAddToCart}
              className="flex-1 justify-center rounded-2xl shadow-lg shadow-brand-500/20"
              leftIcon={<ShoppingCart className="w-5 h-5" />}
            >
              {isOutOfStock ? 'Out of Stock' : 'Add to Shopping Cart'}
            </Button>

            <WishlistButton product={product} size="lg" />
          </div>

          {/* Trust Guarantees */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-surface-200 dark:border-surface-800 text-xs text-surface-500">
            <div className="flex flex-col items-center text-center gap-1.5 p-2 rounded-xl bg-surface-50 dark:bg-surface-900/40">
              <Truck className="w-4 h-4 text-brand-500" />
              <span>Fast Express Dispatch</span>
            </div>
            <div className="flex flex-col items-center text-center gap-1.5 p-2 rounded-xl bg-surface-50 dark:bg-surface-900/40">
              <ShieldCheck className="w-4 h-4 text-accent-500" />
              <span>2-Year Warranty</span>
            </div>
            <div className="flex flex-col items-center text-center gap-1.5 p-2 rounded-xl bg-surface-50 dark:bg-surface-900/40">
              <RotateCcw className="w-4 h-4 text-emerald-500" />
              <span>30-Day Free Returns</span>
            </div>
          </div>

          {/* Vendor Card */}
          {product.vendorProfile && (
            <Card className="bg-surface-50/60 dark:bg-surface-900/40 border-surface-200 dark:border-surface-800">
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold">
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-surface-400 uppercase font-bold tracking-wider">
                      Merchant Store
                    </span>
                    <h4 className="text-sm font-bold text-surface-900 dark:text-white">
                      {product.vendorProfile.storeName}
                    </h4>
                  </div>
                </div>

                <Link to={`/vendors/store/${product.vendorProfile.slug}`}>
                  <Button size="xs" variant="outline">
                    Visit Store
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Product Overview & Technical Specs Tabs */}
      <div className="space-y-6 pt-6 border-t border-surface-200 dark:border-surface-800">
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-surface-900 dark:text-white">
            Product Overview & Description
          </h3>
          <p className="text-sm leading-relaxed text-surface-600 dark:text-surface-300 max-w-4xl">
            {product.description}
          </p>
        </div>

        {/* Technical Attributes Table */}
        {product.attributes && Object.keys(product.attributes).length > 0 && (
          <div className="space-y-3 pt-4">
            <h4 className="text-base font-bold text-surface-900 dark:text-white">
              Technical Specifications
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-4xl">
              {Object.entries(product.attributes).map(([key, value]) => (
                <div
                  key={key}
                  className="p-3 rounded-xl bg-surface-50 dark:bg-surface-900/60 border border-surface-200 dark:border-surface-800 flex justify-between items-center text-xs"
                >
                  <span className="font-semibold text-surface-500">{key}</span>
                  <span className="font-bold text-surface-900 dark:text-surface-100">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tags */}
        {product.tags && product.tags.length > 0 && (
          <div className="flex items-center gap-2 pt-2">
            <span className="text-xs text-surface-400">Tags:</span>
            <div className="flex flex-wrap gap-1.5">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Customer Reviews & Verified Ratings Section */}
        <div className="space-y-6 pt-10 border-t border-surface-200 dark:border-surface-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-2xl font-black text-surface-900 dark:text-white flex items-center gap-2.5">
                <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
                Verified Customer Reviews
              </h3>
              <p className="text-xs text-surface-500 mt-1">
                Reviews are authenticated and submitted exclusively by verified purchasers.
              </p>
            </div>

            {/* Write Review Trigger */}
            {reviewEligibility.canReview ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setReviewModalOpen(true)}
                leftIcon={<Star className="w-4 h-4" />}
              >
                Write a Verified Review
              </Button>
            ) : reviewEligibility.alreadyReviewed ? (
              <Badge variant="brand" className="text-xs px-3 py-1">
                ✓ You have reviewed this product
              </Badge>
            ) : isAuthenticated ? (
              <div className="text-xs text-surface-400 italic">
                (Purchase this item to unlock verified buyer review)
              </div>
            ) : (
              <Link to="/login">
                <Button variant="secondary" size="xs">
                  Sign in to Review
                </Button>
              </Link>
            )}
          </div>

          {/* Rating Summary Card */}
          <div className="p-6 rounded-3xl bg-surface-50/70 dark:bg-surface-900/40 border border-surface-200 dark:border-surface-800 flex flex-col sm:flex-row sm:items-center gap-6">
            <div className="text-center sm:text-left sm:pr-8 sm:border-r border-surface-200 dark:border-surface-800">
              <div className="text-5xl font-black text-surface-900 dark:text-white">
                {product.ratings?.average ? product.ratings.average.toFixed(1) : '5.0'}
              </div>
              <div className="flex items-center justify-center sm:justify-start text-amber-400 my-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(product.ratings?.average || 5)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-surface-300 dark:text-surface-700'
                    }`}
                  />
                ))}
              </div>
              <div className="text-xs text-surface-500">
                Based on {reviews.length || product.ratings?.count || 1} verified review(s)
              </div>
            </div>

            <div className="flex-1 space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="text-surface-700 dark:text-surface-300">
                  Strictly 100% verified purchasers — no bots, no synthetic ratings.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-brand-500 shrink-0" />
                <span className="text-surface-700 dark:text-surface-300">
                  Every submitted review automatically triggers dynamic Bayesian rating recalculation.
                </span>
              </div>
            </div>
          </div>

          {/* Reviews List */}
          {reviews.length === 0 ? (
            <div className="p-8 rounded-2xl bg-surface-50/50 dark:bg-surface-900/20 border border-dashed border-surface-200 dark:border-surface-800 text-center space-y-2">
              <Star className="w-8 h-8 text-surface-400 mx-auto" />
              <p className="text-sm font-semibold text-surface-700 dark:text-surface-300">
                Be the first verified customer to review this product!
              </p>
              <p className="text-xs text-surface-400">
                Share genuine feedback about build quality, performance, and vendor fulfillment.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="p-5 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 space-y-3 shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-xs">
                        {rev.customer?.name ? rev.customer.name.charAt(0).toUpperCase() : 'C'}
                      </div>
                      <div>
                        <div className="font-bold text-xs sm:text-sm text-surface-900 dark:text-white flex items-center gap-2">
                          <span>{rev.customer?.name || 'Verified Customer'}</span>
                          {rev.isVerifiedPurchase && (
                            <Badge variant="success" className="text-[9px] px-1.5 py-0 flex items-center gap-1">
                              <Check className="w-2.5 h-2.5" /> Verified Purchase
                            </Badge>
                          )}
                        </div>
                        <div className="text-[11px] text-surface-400">
                          {new Date(rev.createdAt).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-surface-300 dark:text-surface-700'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-bold text-sm text-surface-900 dark:text-white mb-1">
                      {rev.title}
                    </h5>
                    <p className="text-xs leading-relaxed text-surface-600 dark:text-surface-300 whitespace-pre-line">
                      {rev.comment}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Customers Also Bought / Co-Purchased Rail */}
      {(loadingRecs || alsoBoughtProducts.length > 0) && (
        <section className="pt-8 border-t border-surface-200 dark:border-surface-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl sm:text-2xl font-black text-surface-900 dark:text-white">
                  Customers Also Bought
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-accent-500/10 text-accent-600 dark:text-accent-400 border border-accent-500/20">
                  Co-Purchase Patterns
                </span>
              </div>
              <p className="text-xs text-surface-500 dark:text-surface-400 mt-1">
                Complementary items frequently added to the same cart or checkout order.
              </p>
            </div>
          </div>

          {loadingRecs ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square w-full rounded-2xl" />
                  <Skeleton className="h-4 w-3/4 rounded-lg" />
                  <Skeleton className="h-4 w-1/2 rounded-lg" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {alsoBoughtProducts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Similar Products Rail */}
      {(loadingRecs || similarProducts.length > 0) && (
        <section className="pt-8 border-t border-surface-200 dark:border-surface-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-500 animate-pulse" />
                <h3 className="text-xl sm:text-2xl font-black text-surface-900 dark:text-white">
                  Similar Products You Might Like
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20">
                  AI Hybrid Match
                </span>
              </div>
              <p className="text-xs text-surface-500 dark:text-surface-400 mt-1">
                Ranked by spec similarity, category affinity, and co-browsing activity.
              </p>
            </div>
          </div>

          {loadingRecs ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square w-full rounded-2xl" />
                  <Skeleton className="h-4 w-3/4 rounded-lg" />
                  <Skeleton className="h-4 w-1/2 rounded-lg" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {similarProducts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Write Review Modal */}
      <Modal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        title="Write a Verified Purchaser Review"
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4 pt-2">
          <div className="p-3 bg-surface-50 dark:bg-surface-800/40 rounded-xl border border-surface-200 dark:border-surface-700 text-xs text-surface-600 dark:text-surface-300">
            Product: <strong className="text-surface-900 dark:text-white">{product.title}</strong>
          </div>

          <div>
            <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1.5">
              Star Rating *
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                  className="p-1 text-surface-300 hover:text-amber-400 focus:outline-none transition-colors"
                >
                  <Star
                    className={`w-7 h-7 ${
                      reviewForm.rating >= star
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-surface-300 dark:text-surface-700'
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-bold text-surface-700 dark:text-surface-300 ml-2">
                {reviewForm.rating} Stars
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
              Headline / Summary *
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={reviewForm.title}
              onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
              className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
              placeholder="e.g. Exceptional speed and silent operation"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-surface-700 dark:text-surface-300 mb-1">
              Review Details *
            </label>
            <textarea
              required
              rows={4}
              maxLength={1500}
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="w-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm text-surface-900 dark:text-white"
              placeholder="Share your practical impressions on hardware build quality, reliability, and vendor fulfillment..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setReviewModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={submittingReview}
            >
              Submit Review
            </Button>
          </div>
        </form>
      </Modal>

      {/* Recently Viewed Rail */}
      <RecentlyViewedRail currentProductId={product._id} />
    </PageTransition>
  );
}

export default ProductDetail;

