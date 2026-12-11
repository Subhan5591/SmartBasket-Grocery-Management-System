import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import { BarcodeIcon, CartIcon, ShieldCheckIcon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { getOrdersByUser } from '../services/orderService';

const PAYMENT_LABELS = {
  'demo-upi': 'Demo UPI QR',
  'demo-cod': 'Cash on Delivery (Demo)',
  'demo-online': 'Simulated Online Payment (Demo)',
};

function formatOrderDate(ts) {
  if (!ts) return 'Just now';
  if (typeof ts.toDate === 'function') {
    return ts.toDate().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }
  if (ts.seconds) {
    return new Date(ts.seconds * 1000).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }
  return 'Recent';
}

export default function OrderHistoryPage() {
  const { user, isLoggedIn, loading: authLoading } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadOrders() {
      if (!user?.uid) {
        setOrders([]);
        setLoadingOrders(false);
        return;
      }
      setLoadingOrders(true);
      setError('');
      try {
        const list = await getOrdersByUser(user.uid);
        if (!active) return;
        setOrders(list);
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Unable to fetch your orders from Firestore.');
      } finally {
        if (active) setLoadingOrders(false);
      }
    }

    if (!authLoading) {
      loadOrders();
    }
    return () => {
      active = false;
    };
  }, [user?.uid, authLoading]);

  if (authLoading || loadingOrders) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-4xl items-center justify-center px-4 py-16">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
          <p className="mt-4 text-sm font-medium text-slate-600">
            Loading your Smart Basket orders...
          </p>
        </div>
      </section>
    );
  }

  if (!isLoggedIn) {
    return (
      <section className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600">
          <ShieldCheckIcon className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold text-slate-900">
          Sign In to View Order History
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          Orders are private to your account. Please log in to view your past purchases.
        </p>
        <div className="mt-7 flex gap-3">
          <Button to="/login" variant="primary" size="lg">
            Login
          </Button>
          <Button to="/signup" variant="secondary" size="lg">
            Create Account
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-emerald-100 pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
            Your Purchases
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Order History
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Showing orders placed under your Smart Basket account.
          </p>
        </div>

        <div className="flex gap-2.5">
          <Link
            to="/account"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            My Account
          </Link>
          <Link
            to="/products"
            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Shop Groceries
          </Link>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-emerald-200 bg-white p-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600">
            <CartIcon className="h-8 w-8" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
            No Orders Placed Yet
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Scan products or browse groceries to place your first Smart Basket order.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button to="/products" variant="primary">
              Browse Products
            </Button>
            <Button to="/scanner" variant="secondary">
              <BarcodeIcon className="h-4 w-4" />
              Open Scanner
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-xs transition hover:border-emerald-200"
            >
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs text-slate-400">
                    Order ID:{' '}
                    <span className="font-mono font-semibold text-slate-700">{order.id}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Placed on {formatOrderDate(order.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {order.orderStatus || 'Placed'}
                  </span>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                    Payment: {order.paymentStatus || 'pending'}
                  </span>
                </div>
              </div>

              {/* Purchased Items */}
              <div className="mt-4 space-y-2.5">
                {(order.items || []).map((item, idx) => (
                  <div
                    key={`${order.id}-${item.productId || idx}`}
                    className="flex items-center justify-between rounded-2xl bg-[#FAFBF8] px-4 py-2.5 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-slate-900">{item.name}</span>
                      <span className="ml-2 text-xs text-slate-500">
                        Qty {item.quantity} × ₹{item.price}
                      </span>
                    </div>
                    <span className="font-display font-bold text-slate-900">
                      ₹{Math.round(Number(item.price) * item.quantity * 100) / 100}
                    </span>
                  </div>
                ))}
              </div>

              {/* Footer Totals */}
              <div className="mt-4 flex flex-col justify-between gap-2 border-t border-slate-100 pt-4 text-sm sm:flex-row sm:items-center">
                <span className="text-xs text-slate-500">
                  Method:{' '}
                  <strong className="text-slate-700">
                    {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod || 'Demo Payment'}
                  </strong>
                </span>

                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-medium text-slate-500">Grand Total:</span>
                  <span className="font-display text-xl font-extrabold text-emerald-700">
                    ₹{order.total}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
