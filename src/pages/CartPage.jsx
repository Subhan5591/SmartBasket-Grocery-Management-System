import { Link } from 'react-router-dom';
import Button from '../components/Button';
import ProductImage from '../components/ProductImage';
import {
  ArrowRightIcon,
  BarcodeIcon,
  CartIcon,
  MinusIcon,
  PlusIcon,
  TrashIcon,
} from '../components/Icons';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const {
    cartItems,
    totalItems,
    subtotal,
    grandTotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  if (cartItems.length === 0) {
    return (
      <section className="mx-auto flex min-h-[65vh] max-w-4xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600">
          <CartIcon className="h-10 w-10" />
        </div>
        <h1 className="mt-6 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Your Smart Basket is Empty
        </h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
          Start adding fresh groceries from our aisles or scan product barcodes using the Smart
          Scanner to build your basket.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to="/products" variant="primary" size="lg">
            Browse Products
          </Button>
          <Button to="/scanner" variant="secondary" size="lg">
            <BarcodeIcon className="h-5 w-5" />
            Open Smart Scanner
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-emerald-100 pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
            Live Supermarket Basket
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Shopping Cart ({totalItems} {totalItems === 1 ? 'item' : 'items'})
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/scanner"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-4 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            <BarcodeIcon className="h-4 w-4" />
            Scan More
          </Link>
          <button
            type="button"
            onClick={() => clearCart(false)}
            className="cursor-pointer rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
          >
            Clear Cart
          </button>
        </div>
      </div>

      {/* Cart Items + Order Summary */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Selected Products List */}
        <div className="space-y-4 lg:col-span-8">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-3xl border border-slate-100 bg-white p-4 shadow-xs transition hover:border-emerald-200 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-emerald-50">
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    category={item.category}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div>
                  <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    {item.category || 'Supermarket'}
                  </span>
                  <h2 className="mt-1 font-display text-base font-semibold text-slate-900">
                    {item.name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Unit Price: <span className="font-semibold text-slate-700">₹{item.price}</span>
                    {item.barcode ? ` • #${item.barcode}` : ''}
                    {typeof item.stock === 'number' ? ` • Stock: ${item.stock}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
                {/* Quantity Controls */}
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-1">
                  <button
                    type="button"
                    onClick={() => decreaseQuantity(item.id)}
                    disabled={item.quantity <= 1}
                    aria-label={`Decrease ${item.name} quantity`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white text-emerald-700 shadow-xs transition hover:bg-emerald-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <MinusIcon className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-7 text-center text-sm font-bold text-slate-900">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => increaseQuantity(item.id)}
                    disabled={typeof item.stock === 'number' && item.quantity >= item.stock}
                    aria-label={`Increase ${item.name} quantity`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white text-emerald-700 shadow-xs transition hover:bg-emerald-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Line Item Total */}
                <div className="min-w-22 text-right">
                  <span className="block text-[11px] text-slate-400">Item Total</span>
                  <span className="font-display text-lg font-bold text-slate-900">
                    ₹{Math.round(Number(item.price) * item.quantity * 100) / 100}
                  </span>
                </div>

                {/* Remove Product */}
                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  aria-label={`Remove ${item.name} from cart`}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Bill Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-slate-900">Bill Summary</h2>

            <div className="mt-5 space-y-2.5 border-b border-slate-100 pb-4 text-xs">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between gap-2 text-slate-600">
                  <span className="truncate">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="shrink-0 font-semibold text-slate-900">
                    ₹{Math.round(Number(item.price) * item.quantity * 100) / 100}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Total Items</span>
                <span className="font-semibold text-slate-900">{totalItems}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">₹{subtotal}</span>
              </div>
            </div>

            <div className="mt-5 flex items-baseline justify-between">
              <span className="font-display text-base font-bold text-slate-900">Grand Total</span>
              <span className="font-display text-2xl font-extrabold text-emerald-700">
                ₹{grandTotal}
              </span>
            </div>

            <Button to="/checkout" size="lg" className="mt-6 w-full">
              Proceed to Checkout
              <ArrowRightIcon className="h-4 w-4" />
            </Button>

            <Link
              to="/products"
              className="mt-3 block text-center text-xs font-semibold text-emerald-700 hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
