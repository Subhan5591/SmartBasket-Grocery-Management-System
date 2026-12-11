import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import Button from '../components/Button';
import ProductImage from '../components/ProductImage';
import { CartIcon, CheckCircleIcon, ShieldCheckIcon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { markDemoPaymentSuccessful, placeOrder } from '../services/orderService';

const DEMO_PAYMENT_OPTIONS = [
  {
    id: 'demo-upi',
    label: 'Demo UPI QR',
    badge: 'DEMO',
    description:
      'Simulated Smart Basket UPI QR display. For project demonstration only—no real money is transferred.',
  },
  {
    id: 'demo-cod',
    label: 'Cash on Delivery (Demo)',
    badge: 'DEMO',
    description:
      'Simulated pay-on-delivery or express exit counter option for college demo.',
  },
  {
    id: 'demo-online',
    label: 'Simulated Online Payment (Demo)',
    badge: 'DEMO',
    description:
      'Simulated checkout flow. Does not collect real card details or charge any account.',
  },
];

const PAYMENT_LABELS = {
  'demo-upi': 'Demo UPI QR',
  'demo-cod': 'Cash on Delivery (Demo)',
  'demo-online': 'Simulated Online Payment (Demo)',
};

const PAYMENT_ORDER_STATUSES = {
  'demo-upi': 'Awaiting Demo UPI Payment',
  'demo-cod': 'Placed - Cash on Delivery (Demo)',
  'demo-online': 'Placed - Simulated Online Payment',
};

const PAYMENT_UPI_ID = import.meta.env.VITE_UPI_ID || 'demo@smartbasket';

export default function CheckoutPage() {
  const { cartItems, totalItems, subtotal, grandTotal, clearCart, showToast } = useCart();
  const { user, profile, isLoggedIn } = useAuth();

  const isSubmittingRef = useRef(false);

  const [customer, setCustomer] = useState({
    fullName: '',
    phone: '',
    email: '',
    pickupType: 'express-exit',
    notes: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('demo-upi');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState(null);
  const [paymentQr, setPaymentQr] = useState('');
  const [paymentQrError, setPaymentQrError] = useState('');
  const [isConfirmingDemoPayment, setIsConfirmingDemoPayment] = useState(false);
  const [demoPaymentError, setDemoPaymentError] = useState('');
  const qrAmount = orderConfirmation?.total ?? grandTotal;

  useEffect(() => {
    let isCurrent = true;
    setPaymentQr('');
    const paymentUri = new URLSearchParams({
      pa: PAYMENT_UPI_ID,
      pn: 'Smart Basket',
      am: Number(qrAmount).toFixed(2),
      cu: 'INR',
      tn: 'Smart Basket demo order',
    });

    QRCode.toDataURL(`upi://pay?${paymentUri.toString()}`, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 220,
    })
      .then((dataUrl) => {
        if (isCurrent) {
          setPaymentQr(dataUrl);
          setPaymentQrError('');
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setPaymentQrError(error?.message || 'Unable to generate the payment QR code.');
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [qrAmount]);

  // Pre-fill customer details from AuthContext & Firestore user profile
  useEffect(() => {
    if (!profile && !user) return;
    setCustomer((prev) => ({
      ...prev,
      fullName: prev.fullName || profile?.name || user?.displayName || '',
      phone: prev.phone || profile?.phone || '',
      email: prev.email || profile?.email || user?.email || '',
    }));
  }, [profile, user]);

  const handleFieldChange = (field) => (e) => {
    setCustomer((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateCustomer = () => {
    const newErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneDigits = customer.phone.replace(/\D/g, '');

    if (!customer.fullName.trim() || customer.fullName.trim().length < 2) {
      newErrors.fullName = 'Please enter customer full name.';
    }

    if (!phoneDigits || phoneDigits.length !== 10) {
      newErrors.phone = 'Please enter a valid 10-digit mobile number.';
    }

    if (!customer.email.trim() || !emailPattern.test(customer.email.trim())) {
      newErrors.email = 'Please enter a valid email address for your receipt.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleDemoPaymentConfirmation = async () => {
    if (!orderConfirmation || isConfirmingDemoPayment) return;
    setDemoPaymentError('');
    setIsConfirmingDemoPayment(true);
    try {
      const paymentUpdate = await markDemoPaymentSuccessful(
        user?.uid,
        orderConfirmation.orderId
      );
      setOrderConfirmation((current) => ({ ...current, ...paymentUpdate }));
    } catch (error) {
      setDemoPaymentError(error?.message || 'Unable to confirm demo payment.');
    } finally {
      setIsConfirmingDemoPayment(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;

    setErrors((prev) => ({ ...prev, form: '' }));

    if (cartItems.length === 0) {
      setErrors({ form: 'Your shopping cart is empty.' });
      return;
    }

    if (!isLoggedIn || !user?.uid) {
      setErrors({
        form: 'Please log in first to place an order.',
      });
      return;
    }

    if (!validateCustomer()) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      const orderItems = cartItems.map((item) => ({
        productId: item.id,
        barcode: item.barcode,
        name: item.name,
        quantity: item.quantity,
      }));

      // Note: paymentStatus stays 'pending' because simulated demo payments do not
      // represent confirmed real-world payment provider transactions.
      const result = await placeOrder(user.uid, orderItems, 'pending', {
        customerName: customer.fullName.trim(),
        customerEmail: customer.email.trim(),
        customerPhone: customer.phone.replace(/\D/g, ''),
        paymentMethod,
        pickupType: customer.pickupType,
        notes: customer.notes,
        orderStatus: PAYMENT_ORDER_STATUSES[paymentMethod],
      });

      setOrderConfirmation(result);
      clearCart(true);
      showToast(`Order #${result.orderId} placed successfully!`);
    } catch (error) {
      setErrors({ form: error?.message || 'Unable to submit order to Firestore.' });
      showToast('Unable to place order. Please review the error message.');
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (orderConfirmation) {
    return (
      <section className="mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center px-4 py-14 text-center sm:px-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-700">
          <CheckCircleIcon className="h-10 w-10" />
        </div>
        <span className="mt-5 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
          Order Saved in Firestore
        </span>
        <h1 className="mt-3 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Order Placed Successfully!
        </h1>
        <p className="mt-2 max-w-lg text-sm text-slate-600">
          Your Smart Basket order has been saved to Firestore and inventory stock has been
          updated atomically.
        </p>

        <div className="mt-7 w-full rounded-3xl border border-emerald-100 bg-white p-6 text-left text-sm shadow-sm sm:p-8">
          <div className="grid gap-3 border-b border-slate-100 pb-4 sm:grid-cols-2">
            <div>
              <span className="block text-xs text-slate-400">Unique Order ID</span>
              <span className="font-mono text-xs font-bold text-slate-900">
                {orderConfirmation.orderId}
              </span>
            </div>
            <div>
              <span className="block text-xs text-slate-400">Order Status</span>
              <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                {orderConfirmation.orderStatus}
              </span>
            </div>
            <div>
              <span className="block text-xs text-slate-400">Customer</span>
              <span className="font-semibold text-slate-900">
                {orderConfirmation.customerName}
              </span>
              <span className="block text-xs text-slate-500">
                {orderConfirmation.customerEmail}
                {orderConfirmation.customerPhone ? ` • ${orderConfirmation.customerPhone}` : ''}
              </span>
            </div>
            <div className="sm:col-span-2">
              <span className="block text-xs text-slate-400">Payment Method (DEMO)</span>
              <span className="font-semibold text-slate-900">
                {PAYMENT_LABELS[orderConfirmation.paymentMethod] ||
                  orderConfirmation.paymentMethod}
              </span>
              <span className="block text-xs text-amber-700">
                Status: {orderConfirmation.paymentStatus} (Demo simulation)
              </span>
              {orderConfirmation.paymentMethod === 'demo-upi' && (
                <div className="mt-3 flex flex-col items-center gap-3 rounded-2xl border border-emerald-200 bg-white p-4 text-center sm:flex-row sm:text-left">
                  <div className="flex shrink-0 flex-col items-center gap-2">
                    {paymentQr ? (
                      <img
                        src={paymentQr}
                        alt={`UPI payment QR for ₹${orderConfirmation.total}`}
                        className="h-36 w-36 rounded-xl border border-slate-200 bg-white p-1"
                      />
                    ) : (
                      <div className="flex h-36 w-36 items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-center text-xs text-slate-500">
                        {paymentQrError || 'Generating QR…'}
                      </div>
                    )}
                    {orderConfirmation.paymentStatus === 'paid' ? (
                      <span className="text-xs font-bold text-emerald-700">
                        Demo payment successful
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleDemoPaymentConfirmation}
                        disabled={isConfirmingDemoPayment}
                        className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isConfirmingDemoPayment
                          ? 'Confirming...'
                          : 'Simulate Demo Payment Success'}
                      </button>
                    )}
                    {demoPaymentError && (
                      <p className="max-w-40 text-xs text-rose-600">{demoPaymentError}</p>
                    )}
                  </div>
                  <p className="max-w-md text-xs leading-relaxed text-slate-700">
                    Scan this demo QR with a UPI app. Payee:{' '}
                    <code className="font-mono">{PAYMENT_UPI_ID}</code>. The button simulates
                    success for this demo order only; no real payment is processed.
                  </p>
                </div>
              )}
            </div>
          </div>

          {orderConfirmation.paymentMethod !== 'demo-upi' && (
            <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
              {orderConfirmation.paymentMethod === 'demo-cod' ? (
              <p className="text-xs leading-relaxed text-slate-700">
                Cash on Delivery was selected. Pay when your order is delivered; no online
                payment was collected.
              </p>
              ) : (
                <p className="text-xs leading-relaxed text-slate-700">
                  Simulated Online Payment was selected. This demo does not charge an account, so
                  payment remains pending.
                </p>
              )}
            </div>
          )}

          <h2 className="mt-4 font-display text-sm font-bold text-slate-900">
            Purchased Products
          </h2>
          <div className="mt-2.5 space-y-2">
            {(orderConfirmation.items || []).map((item) => (
              <div
                key={item.productId}
                className="flex items-center justify-between rounded-2xl bg-[#FAFBF8] px-4 py-2.5 text-xs sm:text-sm"
              >
                <div>
                  <span className="font-semibold text-slate-900">{item.name}</span>
                  <span className="ml-2 text-slate-500">
                    Qty {item.quantity} × ₹{item.price}
                  </span>
                </div>
                <span className="font-display font-bold text-slate-900">
                  ₹{Math.round(Number(item.price) * item.quantity * 100) / 100}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-baseline justify-between border-t border-slate-100 pt-4">
            <span className="font-display text-base font-bold text-slate-900">
              Final Verified Amount
            </span>
            <span className="font-display text-2xl font-extrabold text-emerald-700">
              ₹{orderConfirmation.total}
            </span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to="/products" variant="primary" size="lg">
            Continue Shopping
          </Button>
          <Button to="/orders" variant="secondary" size="lg">
            View Order History
          </Button>
        </div>
      </section>
    );
  }

  if (cartItems.length === 0) {
    return (
      <section className="mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600">
          <CartIcon className="h-10 w-10" />
        </div>
        <h1 className="mt-6 font-display text-2xl font-bold text-slate-900">
          No Items Ready for Checkout
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          Add grocery products or scan barcodes first before proceeding to checkout.
        </p>
        <div className="mt-6 flex gap-3">
          <Button to="/products" variant="primary">
            Explore Products
          </Button>
          <Button to="/scanner" variant="secondary">
            Open Scanner
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-emerald-100 pb-6">
        <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
          Express Checkout
        </span>
        <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Complete Your Smart Basket Order
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Verify your customer profile details, select a DEMO payment mode, and submit your order
          to Cloud Firestore.
        </p>
      </div>

      <form onSubmit={handlePlaceOrder} noValidate className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left Column: Customer Details + Demo Payment */}
        <div className="space-y-6 lg:col-span-7">
          {/* Customer Details Card */}
          <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900">Customer Details</h2>
              {isLoggedIn && profile && (
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                  Loaded from Firestore Profile
                </span>
              )}
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-name"
                  className="block text-sm font-medium text-slate-700"
                >
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customer.fullName}
                  onChange={handleFieldChange('fullName')}
                  placeholder="Priya Nair"
                  className={`mt-1 w-full rounded-xl border px-4 py-2.5 text-sm outline-none focus:ring-2 ${
                    errors.fullName
                      ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-200 bg-slate-50/50 focus:border-emerald-500 focus:bg-white focus:ring-emerald-100'
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-sm font-medium text-slate-700"
                >
                  Contact Phone
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={customer.phone}
                  onChange={handleFieldChange('phone')}
                  placeholder="9876543210"
                  className={`mt-1 w-full rounded-xl border px-4 py-2.5 text-sm outline-none focus:ring-2 ${
                    errors.phone
                      ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-200 bg-slate-50/50 focus:border-emerald-500 focus:bg-white focus:ring-emerald-100'
                  }`}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.phone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-sm font-medium text-slate-700"
                >
                  Email Address
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={customer.email}
                  onChange={handleFieldChange('email')}
                  placeholder="priya@example.com"
                  className={`mt-1 w-full rounded-xl border px-4 py-2.5 text-sm outline-none focus:ring-2 ${
                    errors.email
                      ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-200 bg-slate-50/50 focus:border-emerald-500 focus:bg-white focus:ring-emerald-100'
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.email}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-pickup"
                  className="block text-sm font-medium text-slate-700"
                >
                  Checkout Mode
                </label>
                <select
                  id="checkout-pickup"
                  value={customer.pickupType}
                  onChange={handleFieldChange('pickupType')}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="express-exit">In-Store Smart Exit Pass (Walk Out)</option>
                  <option value="store-pickup">Express Store Pickup Counter</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-notes"
                  className="block text-sm font-medium text-slate-700"
                >
                  Order Note (Optional)
                </label>
                <textarea
                  id="checkout-notes"
                  rows={2}
                  value={customer.notes}
                  onChange={handleFieldChange('notes')}
                  placeholder="e.g., Please provide paper carry bag"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>
          </div>

          {/* Demo Payment Section */}
          <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Demo Payment Method
              </h2>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800">
                DEMO ONLY — NO REAL CHARGES
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              All payment options below are simulated for project demonstration. No real card
              details are collected and no real money is transferred.
            </p>

            <div className="mt-4 space-y-3">
              {DEMO_PAYMENT_OPTIONS.map((option) => {
                const active = paymentMethod === option.id;
                return (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                      active
                        ? 'border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500'
                        : 'border-slate-200 hover:border-emerald-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={option.id}
                      checked={active}
                      onChange={() => setPaymentMethod(option.id)}
                      className="mt-1 h-4 w-4 accent-emerald-600"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {option.label}
                        </span>
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                          {option.badge}
                        </span>
                      </div>
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {option.description}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>

            {paymentMethod === 'demo-upi' && (
              <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-emerald-200 bg-[#FAFBF8] p-5 text-center sm:flex-row sm:text-left">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-2">
                  {paymentQr ? (
                    <img
                      src={paymentQr}
                      alt={`UPI payment QR for ₹${grandTotal}`}
                      className="h-full w-full"
                    />
                  ) : (
                    <span className="text-[10px] text-slate-500">
                      {paymentQrError || 'Generating QR…'}
                    </span>
                  )}
                </div>
                <div className="mt-3 sm:mt-0 sm:ml-4">
                  <p className="text-xs font-bold text-emerald-800">
                    DEMO UPI QR — ₹{grandTotal}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Scan with a UPI app. Payee: <code className="font-mono">{PAYMENT_UPI_ID}</code>.
                    This app does not verify payments; orders remain pending. Set{' '}
                    <code className="font-mono">VITE_UPI_ID</code> to use your own UPI ID.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-display text-lg font-bold text-slate-900">Order Summary</h2>
              <Link to="/cart" className="text-xs font-semibold text-emerald-700 hover:underline">
                Edit Cart
              </Link>
            </div>

            <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAFBF8] p-3"
                >
                  <div className="flex items-center gap-3">
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      category={item.category}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        Qty {item.quantity} × ₹{item.price}
                      </p>
                    </div>
                  </div>
                  <span className="font-display text-sm font-bold text-slate-900">
                    ₹{Math.round(Number(item.price) * item.quantity * 100) / 100}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Total Items</span>
                <span className="font-semibold text-slate-900">{totalItems}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">₹{subtotal}</span>
              </div>
              <div className="flex items-baseline justify-between border-t border-slate-100 pt-3">
                <span className="font-display text-base font-bold text-slate-900">Grand Total</span>
                <span className="font-display text-2xl font-extrabold text-emerald-700">
                  ₹{grandTotal}
                </span>
              </div>
            </div>

            {!isLoggedIn && (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                <p className="font-semibold">Login Required for Checkout</p>
                <p className="mt-1">
                  Please{' '}
                  <Link to="/login" className="font-bold text-emerald-700 underline">
                    sign in
                  </Link>{' '}
                  or{' '}
                  <Link to="/signup" className="font-bold text-emerald-700 underline">
                    create an account
                  </Link>{' '}
                  to place your order.
                </p>
              </div>
            )}

            {errors.form && (
              <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {errors.form}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting || !isLoggedIn}
              className="mt-6 w-full"
            >
              {isSubmitting ? 'Placing Order...' : `Place Demo Order (₹${grandTotal})`}
            </Button>

            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3 text-[11px] text-emerald-900">
              <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <span>
                Uses Firestore <code className="font-mono">placeOrder()</code> transaction for
                authoritative pricing, stock deduction, and order storage.
              </span>
            </div>
          </div>
        </aside>
      </form>
    </section>
  );
}
