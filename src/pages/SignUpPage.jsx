import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SmartBasketLogo from '../assets/SmartBasketLogo';
import Button from '../components/Button';
import { EyeIcon, EyeOffIcon, ShieldCheckIcon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function formatSignUpError(error) {
  const code = error?.code || '';
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Please log in instead.';
  }
  if (code === 'auth/weak-password') {
    return 'Password is too weak. Please choose at least 6 characters.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error while connecting to Firebase. Please check your internet connection.';
  }
  if (code === 'permission-denied') {
    return 'Firestore permission denied while creating your customer profile.';
  }
  return error?.message || 'Unable to create your account right now.';
}

export default function SignUpPage() {
  const navigate = useNavigate();
  const { registerCustomer } = useAuth();
  const { showToast } = useCart();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneDigits = formData.phone.replace(/\D/g, '');

    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Please enter your email address.';
    } else if (!emailPattern.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!phoneDigits) {
      newErrors.phone = 'Please enter your mobile number.';
    } else if (phoneDigits.length !== 10) {
      newErrors.phone = 'Please enter a valid 10-digit Indian mobile number.';
    }

    if (!formData.password) {
      newErrors.password = 'Please create a password.';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long.';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const profile = await registerCustomer({
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.replace(/\D/g, ''),
        password: formData.password,
      });
      showToast(`Account created! Welcome, ${profile.name}`);
      navigate('/account');
    } catch (error) {
      setErrors({ form: formatSignUpError(error) });
    } finally {
      setIsSubmitting(false);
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
              Create your Smart Basket shopper account.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-emerald-50">
              Save your details once for faster in-store barcode scanning, personalized grocery
              picks, and express checkout.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-white/20 bg-white/10 p-4 text-xs text-emerald-50 backdrop-blur-xs">
            <div className="flex items-center gap-2 font-semibold text-white">
              <ShieldCheckIcon className="h-4 w-4 text-emerald-200" />
              Firebase Profile Ready
            </div>
            <p className="mt-1 leading-relaxed">
              New accounts are registered via Firebase Authentication and saved to Firestore as
              customer profiles.
            </p>
          </div>
        </div>

        {/* Right sign up form */}
        <div className="p-8 sm:p-10 md:col-span-7">
          <h2 className="font-display text-2xl font-bold text-slate-900">Create Account</h2>
          <p className="mt-1 text-sm text-slate-500">
            Fill in your details to get started with Smart Basket.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {errors.form && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {errors.form}
              </div>
            )}

            {/* Full Name */}
            <div>
              <label htmlFor="signup-name" className="block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                value={formData.fullName}
                onChange={handleChange('fullName')}
                placeholder="Aarav Sharma"
                className={`mt-1 w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 transition outline-none focus:ring-2 ${
                  errors.fullName
                    ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-200 bg-slate-50/50 focus:border-emerald-500 focus:bg-white focus:ring-emerald-100'
                }`}
              />
              {errors.fullName && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.fullName}</p>
              )}
            </div>

            {/* Email & Phone */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="signup-email" className="block text-sm font-medium text-slate-700">
                  Email Address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange('email')}
                  placeholder="aarav@example.com"
                  className={`mt-1 w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 transition outline-none focus:ring-2 ${
                    errors.email
                      ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-200 bg-slate-50/50 focus:border-emerald-500 focus:bg-white focus:ring-emerald-100'
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="signup-phone" className="block text-sm font-medium text-slate-700">
                  Phone Number
                </label>
                <input
                  id="signup-phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange('phone')}
                  placeholder="9876543210"
                  className={`mt-1 w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 transition outline-none focus:ring-2 ${
                    errors.phone
                      ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-200 bg-slate-50/50 focus:border-emerald-500 focus:bg-white focus:ring-emerald-100'
                  }`}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.phone}</p>
                )}
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="signup-password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange('password')}
                  placeholder="Minimum 6 characters"
                  className={`w-full rounded-xl border py-2.5 pr-11 pl-4 text-sm text-slate-900 transition outline-none focus:ring-2 ${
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
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="signup-confirm-password"
                className="block text-sm font-medium text-slate-700"
              >
                Confirm Password
              </label>
              <input
                id="signup-confirm-password"
                type={showPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleChange('confirmPassword')}
                placeholder="Re-enter your password"
                className={`mt-1 w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 transition outline-none focus:ring-2 ${
                  errors.confirmPassword
                    ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-200 bg-slate-50/50 focus:border-emerald-500 focus:bg-white focus:ring-emerald-100'
                }`}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.confirmPassword}</p>
              )}
            </div>

            <Button type="submit" size="lg" disabled={isSubmitting} className="mt-2 w-full">
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-emerald-700 hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
