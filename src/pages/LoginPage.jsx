import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SmartBasketLogo from '../assets/SmartBasketLogo';
import Button from '../components/Button';
import { EyeIcon, EyeOffIcon, ShieldCheckIcon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function formatAuthError(error) {
  const code = error?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many failed attempts. Please wait a moment and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error while connecting to Firebase Auth. Check your internet connection.';
  }
  return error?.message || 'Unable to sign in right now.';
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { loginCustomer, resetPassword, isLoggedIn, profile, profileError, user } = useAuth();
  const { showToast } = useCart();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [resetMessage, setResetMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email.trim()) {
      newErrors.email = 'Please enter your email address.';
    } else if (!emailPattern.test(email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      newErrors.password = 'Please enter your password.';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResetMessage('');

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const signedInProfile = await loginCustomer(email.trim(), password);
      showToast(`Welcome back, ${signedInProfile?.name || 'Shopper'}!`);
      navigate('/products');
    } catch (error) {
      setErrors({ form: formatAuthError(error) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setResetMessage('');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailPattern.test(email.trim())) {
      setErrors((prev) => ({
        ...prev,
        email: 'Enter your registered email first to request a password reset.',
      }));
      return;
    }
    try {
      await resetPassword(email.trim());
      setResetMessage(`Password reset email sent to ${email.trim()}. Please check your inbox.`);
    } catch (error) {
      setErrors({ form: formatAuthError(error) });
    }
  };

  return (
    <section className="mx-auto flex min-h-[calc(100vh-9rem)] max-w-7xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-xl shadow-emerald-950/5 md:grid-cols-12">
        {/* Left brand panel */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-emerald-700 to-green-600 p-8 text-white md:col-span-5">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <SmartBasketLogo className="h-9 w-9 rounded-xl shadow-sm" />
              <span className="font-display text-lg font-bold">Smart Basket</span>
            </Link>
            <h1 className="mt-8 font-display text-2xl font-bold leading-snug sm:text-3xl">
              Welcome back to faster grocery shopping.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-emerald-50">
              Sign in to sync your Smart Basket across aisles, access your digital bills, and check
              out in seconds.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-white/20 bg-white/10 p-4 text-xs text-emerald-50 backdrop-blur-xs">
            <div className="flex items-center gap-2 font-semibold text-white">
              <ShieldCheckIcon className="h-4 w-4 text-emerald-200" />
              Firebase Auth Connected
            </div>
            <p className="mt-1 leading-relaxed">
              Customer accounts are authenticated securely via Firebase Authentication and
              Firestore user profiles.
            </p>
          </div>
        </div>

        {/* Right login form */}
        <div className="p-8 sm:p-10 md:col-span-7">
          <h2 className="font-display text-2xl font-bold text-slate-900">Customer Login</h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter your email and password to continue.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            {errors.form && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {errors.form}
              </div>
            )}

            {/* Email Input */}
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                placeholder="you@example.com"
                className={`mt-1.5 w-full rounded-xl border px-4 py-3 text-sm text-slate-900 transition outline-none focus:ring-2 ${
                  errors.email
                    ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-200 bg-slate-50/50 focus:border-emerald-500 focus:bg-white focus:ring-emerald-100'
                }`}
              />
              {errors.email && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.email}</p>
              )}
            </div>

            {/* Password Input with Show/Hide */}
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="cursor-pointer text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="Enter your password"
                  className={`w-full rounded-xl border py-3 pr-12 pl-4 text-sm text-slate-900 transition outline-none focus:ring-2 ${
                    errors.password
                      ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-200 bg-slate-50/50 focus:border-emerald-500 focus:bg-white focus:ring-emerald-100'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-3 flex cursor-pointer items-center text-slate-400 hover:text-emerald-700"
                >
                  {showPassword ? (
                    <EyeOffIcon className="h-5 w-5" />
                  ) : (
                    <EyeIcon className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.password}</p>
              )}
            </div>

            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Signing In...' : 'Login'}
            </Button>
          </form>

          {isLoggedIn && (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
              {profileError ? (
                <p className="font-semibold text-rose-700">{profileError}</p>
              ) : (
                <>
                  <p className="font-semibold">
                    Signed in as {profile?.name || user?.email}
                  </p>
                  <div className="mt-1.5 flex gap-4">
                    <Link to="/account" className="font-semibold text-emerald-700 hover:underline">
                      My Account →
                    </Link>
                    <Link to="/products" className="font-semibold text-emerald-700 hover:underline">
                      Browse Products →
                    </Link>
                  </div>
                </>
              )}
            </div>
          )}

          {resetMessage && (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
              <p className="font-semibold">Password Reset Sent</p>
              <p className="mt-1 leading-relaxed">{resetMessage}</p>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-slate-500">
            Don&apos;t have a Smart Basket account?{' '}
            <Link to="/signup" className="font-semibold text-emerald-700 hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
