import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Loader2, ArrowRight, Tag, Sparkles } from 'lucide-react';
import api from '../../lib/api';

export function SearchBar({ className = '', placeholder = 'Search AI products, brands, categories...' }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  // Keyboard shortcut '/' to focus search input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const handler = setTimeout(async () => {
      try {
        const res = await api.get(`/products?search=${encodeURIComponent(trimmed)}&limit=5`);
        const items = Array.isArray(res.data?.data) ? res.data.data : (res.data?.data?.products || []);
        setResults(items);
        setIsOpen(true);
        setSelectedIndex(-1);
      } catch (err) {
        console.error('Autosuggest search error:', err);
      } finally {
        setIsLoading(false);
      }
    }, 280);

    return () => clearTimeout(handler);
  }, [query]);

  const handleSelectProduct = (product) => {
    setIsOpen(false);
    setQuery('');
    navigate(`/products/${product.slug || product._id}`);
  };

  const handleSubmitSearch = (e) => {
    e?.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    if (selectedIndex >= 0 && results[selectedIndex]) {
      handleSelectProduct(results[selectedIndex]);
      return;
    }

    setIsOpen(false);
    navigate(`/products?search=${encodeURIComponent(trimmed)}`);
  };

  const handleKeyDown = (e) => {
    if (!isOpen || results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const popularTags = ['Smart Home', 'Wearables', 'Audio', 'Robotics', 'Cameras'];

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <form onSubmit={handleSubmitSearch} className="relative flex items-center">
        <Search className="w-4 h-4 absolute left-3.5 text-surface-400 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full bg-surface-100 dark:bg-surface-900 border border-surface-200 dark:border-surface-800 rounded-xl pl-9 pr-14 py-2 text-xs sm:text-sm text-surface-900 dark:text-surface-100 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all"
        />

        <div className="absolute right-2.5 flex items-center gap-1.5">
          {isLoading ? (
            <Loader2 className="w-4 h-4 text-brand-500 animate-spin" />
          ) : query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setResults([]);
                inputRef.current?.focus();
              }}
              className="p-1 rounded-md text-surface-400 hover:text-surface-700 dark:hover:text-surface-200"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-block text-[10px] px-1.5 py-0.5 rounded bg-surface-200 dark:bg-surface-800 text-surface-500 font-mono">
              /
            </kbd>
          )}
        </div>
      </form>

      {/* Dropdown Autosuggest Menu */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-white dark:bg-surface-900 rounded-2xl shadow-2xl border border-surface-200 dark:border-surface-800 overflow-hidden divide-y divide-surface-100 dark:divide-surface-800">
          {/* Quick Category Chips when query is empty or short */}
          {query.trim().length < 2 && (
            <div className="p-3 bg-surface-50/50 dark:bg-surface-950/40">
              <div className="text-[11px] font-semibold text-surface-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Tag className="w-3 h-3" /> Popular Searches
              </div>
              <div className="flex flex-wrap gap-1.5">
                {popularTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setQuery(tag);
                      setIsOpen(false);
                      navigate(`/products?search=${encodeURIComponent(tag)}`);
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs bg-white dark:bg-surface-800 text-surface-700 dark:text-surface-300 border border-surface-200 dark:border-surface-700 hover:border-brand-500 hover:text-brand-500 transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Result items */}
          {results.length > 0 && (
            <div className="py-2 max-h-80 overflow-y-auto">
              <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-surface-400">
                Products Matching "{query}"
              </div>
              {results.map((product, idx) => {
                const primaryImg =
                  product.images?.find((img) => img.isPrimary)?.url ||
                  product.images?.[0]?.url ||
                  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800';

                const isSelected = selectedIndex === idx;

                return (
                  <div
                    key={product._id}
                    onClick={() => handleSelectProduct(product)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-900 dark:text-brand-100'
                        : 'hover:bg-surface-50 dark:hover:bg-surface-800/60'
                    }`}
                  >
                    <img
                      src={primaryImg}
                      alt={product.title}
                      className="w-10 h-10 rounded-lg object-cover bg-surface-100 dark:bg-surface-800 shrink-0 border border-surface-200 dark:border-surface-700"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-surface-900 dark:text-white truncate">
                        {product.title}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-surface-400 mt-0.5">
                        <span className="font-semibold text-surface-500">{product.brand}</span>
                        {product.category?.name && <span>• {product.category.name}</span>}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-black text-surface-900 dark:text-white">
                        ${(product.finalPrice || product.price).toFixed(2)}
                      </span>
                      {product.discount > 0 && (
                        <div className="text-[10px] text-rose-500 font-bold">
                          -{product.discount}%
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* No results message */}
          {query.trim().length >= 2 && !isLoading && results.length === 0 && (
            <div className="p-4 text-center text-xs text-surface-400">
              No matching products found for "<span className="font-semibold text-surface-600 dark:text-surface-200">{query}</span>".
            </div>
          )}

          {/* View All Matches Footer */}
          {query.trim().length >= 2 && (
            <button
              type="button"
              onClick={handleSubmitSearch}
              className="w-full p-2.5 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/30 flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>See all search results for "{query}"</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
