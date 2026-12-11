import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { BarcodeIcon, SearchIcon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  CATEGORIES,
  enrichProductDisplay,
  NEW_CATALOG_PRODUCTS,
} from '../data/products';
import { getProducts, seedExpandedCatalogProducts } from '../services/productService';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAdmin } = useAuth();
  const { showToast } = useCart();

  const initialCategory = searchParams.get('category');
  const validInitialCategory = CATEGORIES.includes(initialCategory) ? initialCategory : 'All';

  const [selectedCategory, setSelectedCategory] = useState(validInitialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [unseededCount, setUnseededCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [dataSourceNotice, setDataSourceNotice] = useState('');

  const loadCatalog = async () => {
    setLoading(true);
    try {
      const firestoreProducts = await getProducts();
      const enrichedFirestore = firestoreProducts.map(enrichProductDisplay);
      const existingBarcodes = new Set(
        enrichedFirestore.map((item) => String(item.barcode || '').trim())
      );

      const pendingLocalItems = NEW_CATALOG_PRODUCTS.filter(
        (item) => !existingBarcodes.has(String(item.barcode).trim())
      ).map((item) => ({ ...item, isLocalPreview: true }));

      setUnseededCount(pendingLocalItems.length);
      setProducts([...enrichedFirestore, ...pendingLocalItems]);

      if (pendingLocalItems.length > 0) {
        setDataSourceNotice(
          `Loaded ${enrichedFirestore.length} live Firestore product(s) plus ${pendingLocalItems.length} expanded catalog product(s) awaiting admin Firestore sync.`
        );
      } else {
        setDataSourceNotice('');
      }
    } catch (error) {
      setProducts(NEW_CATALOG_PRODUCTS.map((item) => ({ ...item, isLocalPreview: true })));
      setUnseededCount(NEW_CATALOG_PRODUCTS.length);
      setDataSourceNotice(
        `Unable to load Firestore products (${error?.message || 'connection error'}). Showing local catalog preview.`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const handleAdminSync = async () => {
    if (!isAdmin || isSyncing) return;
    setIsSyncing(true);
    try {
      const res = await seedExpandedCatalogProducts();
      showToast(
        `Synced ${res.addedCount} new product(s) to Firestore (${res.skippedCount} existing preserved).`
      );
      await loadCatalog();
    } catch (err) {
      showToast(err?.message || 'Unable to sync products to Firestore.');
    } finally {
      setIsSyncing(false);
    }
  };

  const availableCategories = useMemo(() => {
    const dynamicCats = products.map((p) => p.category || 'Supermarket');
    return ['All', ...new Set([...CATEGORIES.slice(1), ...dynamicCats])];
  }, [products]);

  // Keep selected category synchronized with ?category= URL parameter
  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && availableCategories.includes(paramCat)) {
      setSelectedCategory(paramCat);
    } else if (!paramCat) {
      setSelectedCategory('All');
    }
  }, [searchParams, availableCategories]);

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    if (category === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  };

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const productCategory = product.category || 'Supermarket';
      const matchesCategory =
        selectedCategory === 'All' || productCategory === selectedCategory;
      const matchesSearch =
        !query ||
        (product.name || '').toLowerCase().includes(query) ||
        productCategory.toLowerCase().includes(query) ||
        (product.unit || '').toLowerCase().includes(query) ||
        String(product.barcode || '').includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50/80 via-white to-lime-50/60 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
            Supermarket Aisles
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Fresh Groceries &amp; Daily Essentials
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Browse {products.length} products across 6 categories, search items, or scan any
            Code 128 barcode with the Smart Scanner.
          </p>
        </div>

        <Link
          to="/scanner"
          className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700"
        >
          <BarcodeIcon className="h-5 w-5" />
          Scan a Barcode
        </Link>
      </div>

      {/* Search & Filter Controls */}
      <div className="mt-8 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Search Input */}
          <div className="relative w-full sm:max-w-md">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search apples, milk, detergent, or barcode..."
              aria-label="Search grocery products"
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 pr-4 pl-11 text-sm text-slate-900 shadow-xs transition outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <p className="text-sm font-medium text-slate-500">
            Showing <span className="font-bold text-slate-900">{filteredProducts.length}</span>{' '}
            {filteredProducts.length === 1 ? 'product' : 'products'}
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Product categories">
          {availableCategories.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategorySelect(category)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {dataSourceNotice && (
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 sm:flex-row sm:items-center">
            <span>{dataSourceNotice}</span>
            {isAdmin && unseededCount > 0 && (
              <button
                type="button"
                onClick={handleAdminSync}
                disabled={isSyncing}
                className="shrink-0 cursor-pointer rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {isSyncing ? 'Syncing...' : `Sync ${unseededCount} Products to Firestore`}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-96 animate-pulse rounded-3xl border border-slate-100 bg-white p-5"
            >
              <div className="h-40 rounded-2xl bg-slate-100" />
              <div className="mt-4 h-4 w-24 rounded bg-slate-100" />
              <div className="mt-2 h-5 w-3/4 rounded bg-slate-100" />
              <div className="mt-6 h-10 w-full rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id || product.barcode} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-12 rounded-3xl border border-dashed border-emerald-200 bg-white p-12 text-center">
          <p className="font-display text-lg font-semibold text-slate-900">
            No matching groceries found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search term or switching back to All categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              handleCategorySelect('All');
            }}
            className="mt-5 cursor-pointer rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Reset Filters
          </button>
        </div>
      )}
    </section>
  );
}
