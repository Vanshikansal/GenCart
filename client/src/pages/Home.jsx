import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Store,
  Layers,
  Activity,
  CheckCircle2,
  Package,
  Truck,
  Zap,
  Star,
  RefreshCw,
  Cpu,
  Compass,
  Award,
  ChevronRight,
  Clock,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProductCard } from '../components/products/ProductCard';
import { RecentlyViewedRail } from '../components/products/RecentlyViewedRail';
import { SEO } from '../components/common/SEO';
import { PageTransition } from '../components/layout/PageTransition';
import { useAuthStore } from '../store/authStore';
import { getRecommendationsForYou, getTrendingProducts } from '../lib/recommendations';
import api from '../lib/api';
import heroShowcase from '../assets/hero-showcase.jpg';

export function Home() {
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();

  const [recommendations, setRecommendations] = useState([]);
  const [trending, setTrending] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(true);
  const [loadingCats, setLoadingCats] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      setLoadingRecs(true);
      try {
        const [recs, trend, catsRes] = await Promise.all([
          getRecommendationsForYou(8),
          getTrendingProducts(4),
          api.get('/categories').catch(() => ({ data: { data: [] } })),
        ]);

        if (isMounted) {
          setRecommendations(recs || []);
          setTrending(trend || []);
          setCategories(catsRes.data?.data || []);
        }
      } catch (err) {
        console.error('Failed to load home page catalog data:', err);
      } finally {
        if (isMounted) {
          setLoadingRecs(false);
          setLoadingCats(false);
        }
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  const valueProps = [
    {
      icon: Sparkles,
      title: 'Neural Recommendations',
      description: 'Hybrid TF-IDF & item collaborative filtering tailored to your browsing behavior.',
      color: 'text-brand-500 bg-brand-500/10',
    },
    {
      icon: Store,
      title: 'Curated Multi-Vendor Hub',
      description: 'Handpicked independent hardware and technology brands verified by platform admins.',
      color: 'text-accent-500 bg-accent-500/10',
    },
    {
      icon: Truck,
      title: 'Unified Split Checkout',
      description: 'Buy from multiple merchants in a single transaction with separate carrier tracking.',
      color: 'text-emerald-500 bg-emerald-500/10',
    },
    {
      icon: ShieldCheck,
      title: 'Verified Purchaser Reviews',
      description: 'Only confirmed buyers who have received delivery can rate and review products.',
      color: 'text-amber-500 bg-amber-500/10',
    },
  ];

  return (
    <PageTransition className="flex flex-col gap-16 sm:gap-24 py-6 sm:py-10">
      <SEO
        title="AI-Powered Multi-Vendor Marketplace"
        description="Discover next-generation electronics, smart devices, and hardware from verified merchants with AI-driven personalized recommendations."
      />

      {/* Hero Section */}
      <section className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-brand-950/95 via-surface-900 to-surface-950 text-white border border-surface-800 shadow-2xl">
          {/* Ambient decorative glowing orbs */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 xl:p-20 flex flex-col justify-center space-y-6">
              <div className="inline-flex w-fit items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-brand-300">
                <Sparkles className="w-3.5 h-3.5 text-brand-400" />
                <span>Hybrid Content & Collaborative Filtering Engine</span>
              </div>

              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-black tracking-tight leading-[1.08] text-white">
                Next-Gen Commerce,{' '}
                <span className="bg-gradient-to-r from-brand-400 via-emerald-300 to-accent-300 bg-clip-text text-transparent">
                  Intelligently Curated
                </span>{' '}
                for You.
              </h1>

              <p className="text-base sm:text-lg text-surface-300 leading-relaxed max-w-2xl font-normal">
                Explore hundreds of breakthrough smart hardware devices, AI gear, and accessories from
                verified independent merchants. Single split checkout, individual carrier tracking, and
                instant personalized discovery.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link to="/products">
                  <Button
                    variant="primary"
                    size="lg"
                    className="rounded-2xl shadow-xl shadow-brand-500/30 font-bold"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Explore Catalog
                  </Button>
                </Link>
                <Link to="/register-vendor">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="rounded-2xl bg-white/10 hover:bg-white/15 text-white border-white/10 font-bold backdrop-blur-md"
                    leftIcon={<Store className="w-4 h-4 text-brand-300" />}
                  >
                    Become a Merchant
                  </Button>
                </Link>
              </div>

              {/* Quick stats counter */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 border-t border-white/10">
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-white">120+</div>
                  <div className="text-xs text-surface-400 font-medium">Curated SKUs</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-400">100%</div>
                  <div className="text-xs text-surface-400 font-medium">Verified Merchants</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-brand-300">Split-Order</div>
                  <div className="text-xs text-surface-400 font-medium">Multi-Vendor Cart</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-accent-300">4.9 ★</div>
                  <div className="text-xs text-surface-400 font-medium">Purchaser Rating</div>
                </div>
              </div>
            </div>

            {/* Big Full-Height Hero Showcase Visual */}
            <div className="lg:col-span-6 relative min-h-[340px] sm:min-h-[440px] lg:min-h-[560px] flex items-center justify-center overflow-hidden bg-surface-950/60">
              <div className="absolute inset-0 bg-gradient-to-tr from-brand-500/15 via-transparent to-accent-500/15 pointer-events-none z-10" />
              <div className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-surface-900/90 to-transparent pointer-events-none z-10" />
              <img
                src={heroShowcase}
                alt="Curated smart hardware devices including wireless headphones, AI speaker, smartwatch, and earbuds"
                className="w-full h-full object-cover object-center select-none scale-[1.03]"
              />
              <div className="absolute bottom-5 right-5 z-20 hidden sm:flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-surface-950/75 backdrop-blur-md border border-white/15 shadow-xl text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-semibold text-white">AI-Curated Hardware Flagships</span>
                <span className="text-brand-300 font-mono">2026</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Propositions / Why GenCart */}
      <section className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {valueProps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-sm hover:shadow-md transition-shadow space-y-3"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-surface-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-xs text-surface-500 dark:text-surface-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Categories Grid */}
      <section className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white flex items-center gap-2.5">
              <Layers className="w-6 h-6 text-brand-500" />
              Explore Collections
            </h2>
            <p className="text-xs sm:text-sm text-surface-400 mt-1">
              Browse by specialized hardware and intelligent device categories
            </p>
          </div>

          <Link
            to="/products"
            className="text-xs sm:text-sm font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 group self-start sm:self-center"
          >
            <span>View All Categories</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 sm:gap-5">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat._id}
              to={`/products?category=${cat.slug || cat._id}`}
              className="group p-5 rounded-3xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 hover:border-brand-500/50 dark:hover:border-brand-500/50 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between h-36"
            >
              <div>
                <div className="w-10 h-10 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-base group-hover:scale-110 transition-transform">
                  {cat.name.charAt(0)}
                </div>
                <h3 className="text-sm font-bold text-surface-900 dark:text-white mt-3 group-hover:text-brand-500 transition-colors truncate">
                  {cat.name}
                </h3>
              </div>
              <div className="flex items-center justify-between text-xs text-surface-400 pt-2 border-t border-surface-100 dark:border-surface-800">
                <span>{cat.productCount || 10}+ items</span>
                <ArrowRight className="w-3.5 h-3.5 text-surface-300 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* AI Personalized Recommendations Rail */}
      <section className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white flex items-center gap-2.5">
                <Sparkles className="w-6 h-6 text-brand-500" />
                Recommended For You
              </h2>
              <Badge variant="brand" className="text-[10px] uppercase font-bold">
                AI Match
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-surface-400 mt-1">
              Ranked in real-time by your interactions, category affinities, and collaborative habits
            </p>
          </div>

          <Link
            to="/products"
            className="text-xs sm:text-sm font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 group self-start sm:self-center"
          >
            <span>Explore All Matches</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loadingRecs ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-80 rounded-3xl bg-surface-200 dark:bg-surface-800 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {recommendations.slice(0, 8).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Promotional Split Order Banner */}
      <section className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="rounded-3xl bg-gradient-to-r from-accent-600 via-brand-600 to-brand-800 text-white p-8 sm:p-12 lg:p-16 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-2xl overflow-hidden relative">
          <div className="relative z-10 max-w-xl space-y-4 text-center lg:text-left">
            <Badge variant="accent" className="bg-white/20 text-white border-white/20 text-xs">
              Unified Multi-Vendor Cart
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-black leading-tight text-white">
              Buy from Multiple Independent Brands in a Single Order
            </h2>
            <p className="text-sm sm:text-base text-white/90 leading-relaxed font-normal">
              No need to checkout five times. GenCart partitions your order automatically into vendor
              sub-orders. Each merchant packages, fulfills, and ships directly to your address with
              dedicated carrier tracking codes.
            </p>
            <div className="pt-2">
              <Link to="/products">
                <Button
                  variant="secondary"
                  size="md"
                  className="rounded-2xl bg-white text-surface-900 hover:bg-white/90 font-bold shadow-lg"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Start Building Your Cart
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative z-10 w-full max-w-sm bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-5 space-y-3.5 shadow-inner text-xs">
            <div className="flex items-center justify-between font-bold border-b border-white/10 pb-2">
              <span className="flex items-center gap-2">
                <Package className="w-4 h-4 text-emerald-300" />
                Atomic Checkout Splitting
              </span>
              <span className="text-emerald-300 font-mono">ORDER #GC-288</span>
            </div>
            <div className="space-y-2">
              <div className="p-2.5 rounded-xl bg-white/10 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white">Sub-Order #1: NovaTech Labs</div>
                  <div className="text-[11px] text-white/70">Smart Sensor Hub (Qty 1)</div>
                </div>
                <Badge variant="success" className="text-[10px] bg-emerald-500/80 text-white">
                  Shipped
                </Badge>
              </div>
              <div className="p-2.5 rounded-xl bg-white/10 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white">Sub-Order #2: SonicAcoustics</div>
                  <div className="text-[11px] text-white/70">Neural Earbuds (Qty 2)</div>
                </div>
                <Badge variant="warning" className="text-[10px] bg-amber-500/80 text-white">
                  Confirmed
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Velocity Products */}
      {trending.length > 0 && (
        <section className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white flex items-center gap-2.5">
                <TrendingUp className="w-6 h-6 text-rose-500" />
                Trending Hot Picks
              </h2>
              <p className="text-xs sm:text-sm text-surface-400 mt-1">
                Highest customer velocity and co-purchase frequency this week
              </p>
            </div>

            <Link
              to="/products"
              className="text-xs sm:text-sm font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 group self-start sm:self-center"
            >
              <span>View All Trending</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {trending.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Rail */}
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <RecentlyViewedRail />
      </div>
    </PageTransition>
  );
}

export default Home;
