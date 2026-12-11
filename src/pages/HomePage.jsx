import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Button from '../components/Button';
import ProductCard from '../components/ProductCard';
import {
  ArrowRightIcon,
  BarcodeIcon,
  BoltIcon,
  CartIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
} from '../components/Icons';
import { CATEGORY_INFO, PRODUCTS } from '../data/products';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Walk In & Open Smart Basket',
    description:
      'Open the Smart Basket web app on your phone as you enter the supermarket or browse aisles online.',
  },
  {
    step: '02',
    title: 'Scan Product Barcodes',
    description:
      'Point the Smart Scanner at any item barcode or enter the barcode number to see live price and details.',
  },
  {
    step: '03',
    title: 'Track Your Live Basket',
    description:
      'Items go straight into your digital cart with instant quantity controls and transparent Rupee totals.',
  },
  {
    step: '04',
    title: 'Skip the Billing Queue',
    description:
      'Review your summary and proceed to Express Checkout in seconds—no waiting in long counter lines.',
  },
];

export default function HomePage() {
  const { hash } = useLocation();
  const popularProducts = PRODUCTS.filter((product) => product.popular).slice(0, 8);

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [hash]);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FAFBF8] via-emerald-50/40 to-lime-50/50 pt-10 pb-16 sm:pt-16 sm:pb-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-emerald-700 shadow-xs">
              <BoltIcon className="h-4 w-4 text-emerald-600" />
              Queue-Free Supermarket Experience
            </div>

            <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Smart Shopping.{' '}
              <span className="bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">
                Faster Checkout.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Say goodbye to long supermarket billing queues. With Smart Basket, browse fresh
              groceries, scan product barcodes right from the aisle, watch your live bill in Indian
              Rupees, and check out effortlessly.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button to="/scanner" variant="primary" size="lg">
                <BarcodeIcon className="h-5 w-5" />
                Start Shopping
              </Button>
              <Button to="/products" variant="secondary" size="lg">
                Explore Products
                <ArrowRightIcon className="h-4 w-4" />
              </Button>
            </div>

            {/* Trust highlights */}
            <div className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-emerald-100 pt-6">
              <div>
                <p className="font-display text-2xl font-bold text-slate-900">3x Faster</p>
                <p className="text-xs text-slate-500">Exit without waiting</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-slate-900">18+ Items</p>
                <p className="text-xs text-slate-500">Fresh daily essentials</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-slate-900">Live ₹ Bill</p>
                <p className="text-xs text-slate-500">Real-time cart tracking</p>
              </div>
            </div>
          </div>

          {/* Interactive Hero Preview Card */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md rounded-3xl border border-emerald-100 bg-white p-6 shadow-2xl shadow-emerald-950/10">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
                    Live Smart Basket
                  </p>
                  <p className="font-display text-lg font-bold text-slate-900">
                    Scan &amp; Go Preview
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Ready
                </span>
              </div>

              <div className="mt-5 space-y-3">
                {PRODUCTS.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-2xl border border-slate-100 bg-[#FAFBF8] p-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-12 w-12 rounded-xl object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                        <p className="font-mono text-[11px] text-slate-400">
                          Barcode: {item.barcode}
                        </p>
                      </div>
                    </div>
                    <span className="font-display text-sm font-bold text-emerald-700">
                      ₹{item.price}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between rounded-2xl bg-emerald-600 px-4 py-3.5 text-white">
                <div className="flex items-center gap-2.5">
                  <ShieldCheckIcon className="h-5 w-5 text-emerald-100" />
                  <span className="text-xs font-medium text-emerald-50">
                    Instant barcode lookup enabled
                  </span>
                </div>
                <Link
                  to="/scanner"
                  className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
                >
                  Try Scanner
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Grocery Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
              Shop by Aisle
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Featured Grocery Categories
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            View all categories
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_INFO.map((cat) => (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="group flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl font-display text-lg font-bold ${cat.iconBg}`}
                >
                  {cat.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900 group-hover:text-emerald-700">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-500">{cat.tagline}</p>
                </div>
              </div>
              <span className="rounded-full bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 transition group-hover:bg-emerald-50 group-hover:text-emerald-700">
                {cat.itemCount} items
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Products Section */}
      <section className="border-y border-emerald-100/80 bg-white/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
                Customer Favourites
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                Popular Supermarket Picks
              </h2>
            </div>
            <Button to="/products" variant="secondary" size="sm">
              Browse Full Catalog
              <ArrowRightIcon className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {popularProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* About / How It Works Section */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
            How Smart Basket Works
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            From Aisle to Exit in 4 Simple Steps
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Designed to make everyday supermarket shopping faster, transparent, and queue-free for
            every shopper.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <div
              key={item.step}
              className="relative rounded-3xl border border-emerald-100 bg-white p-6 shadow-xs transition hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-950/5"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 font-display text-sm font-bold text-white shadow-sm shadow-emerald-600/20">
                {item.step}
              </span>
              <h3 className="mt-4 font-display text-base font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{item.description}</p>
            </div>
          ))}
        </div>

        {/* Bottom CTA Banner */}
        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-emerald-700 to-green-600 p-8 text-white shadow-xl shadow-emerald-900/10 sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <CheckCircleIcon className="h-4 w-4 text-emerald-200" />
              Ready to try queue-free billing?
            </div>
            <h3 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
              Try the Smart Barcode Scanner Now
            </h3>
            <p className="mt-2 text-sm text-emerald-50">
              Test scanning or entering a sample grocery barcode to add products straight into your
              live Smart Basket.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/scanner"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-emerald-700 shadow-sm transition hover:bg-emerald-50"
            >
              <BarcodeIcon className="h-5 w-5" />
              Open Scanner
            </Link>
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-emerald-800/40 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800/60"
            >
              <CartIcon className="h-5 w-5" />
              View Cart
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
