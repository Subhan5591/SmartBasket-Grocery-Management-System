import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import { ArrowRightIcon, CheckCircleIcon, ShieldCheckIcon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function formatTimestamp(ts) {
  if (!ts) return 'Just created';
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
  return 'Available';
}

export default function AccountPage() {
  const { user, profile, profileError, loading, isLoggedIn, updateUserProfile, logout } =
    useAuth();
  const { showToast } = useCart();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState('');

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.name || '');
    setPhone(profile.phone || '');
  }, [profile]);

  const validate = () => {
    const nextErrors = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters.';
    }
    const digits = phone.replace(/\D/g, '');
    if (phone.trim() && digits.length !== 10) {
      nextErrors.phone = 'Enter a valid 10-digit mobile number or leave blank.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaveSuccess('');
    if (!validate()) return;

    setIsSaving(true);
    try {
      await updateUserProfile({
        name: fullName.trim(),
        phone: phone.replace(/\D/g, ''),
      });
      setSaveSuccess('Profile updated in Firestore successfully.');
      showToast('Profile updated successfully.');
    } catch (err) {
      setErrors({ form: err?.message || 'Unable to update profile in Firestore.' });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-4xl items-center justify-center px-4 py-16">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
          <p className="mt-4 text-sm font-medium text-slate-600">Loading your account...</p>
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
          Sign In to View Your Account
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          Access your Smart Basket customer profile, update contact details, and track your order
          history.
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
            Customer Profile
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            My Account
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your Smart Basket shopper details stored in Cloud Firestore.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button to="/orders" variant="secondary" size="sm">
            View Order History
            <ArrowRightIcon className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={async () => {
              await logout();
              showToast('Signed out of Smart Basket');
            }}
          >
            Logout
          </Button>
        </div>
      </div>

      {profileError && !profile ? (
        <div className="mt-8 rounded-3xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          <p className="font-semibold">Customer Profile Missing</p>
          <p className="mt-1">{profileError}</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left: Read-Only Account Summary */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-3.5 border-b border-slate-100 pb-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 font-display text-lg font-bold text-white">
                  {(profile?.name || user?.email || 'S').charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-lg font-bold text-slate-900">
                    {profile?.name || user?.displayName || 'Customer'}
                  </h2>
                  <p className="truncate text-xs text-slate-500">{profile?.email || user?.email}</p>
                </div>
              </div>

              <dl className="mt-5 space-y-3.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">Account Role</dt>
                  <dd className="rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700 capitalize">
                    {profile?.role || 'customer'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">Phone Number</dt>
                  <dd className="font-medium text-slate-900">
                    {profile?.phone || 'Not provided'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">Account Created</dt>
                  <dd className="text-xs font-medium text-slate-700">
                    {formatTimestamp(profile?.createdAt)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 rounded-2xl border border-emerald-100 bg-[#FAFBF8] p-3.5 text-[11px] text-slate-600">
                <span className="font-semibold text-slate-800">Security Note:</span> Role
                permissions are protected by Firestore security rules and cannot be changed from
                the client.
              </div>
            </div>

            <Link
              to="/orders"
              className="flex items-center justify-between rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-lime-50/70 p-5 transition hover:border-emerald-200 hover:shadow-sm"
            >
              <div>
                <p className="font-display text-base font-bold text-slate-900">Order History</p>
                <p className="text-xs text-slate-600">
                  View all your past Smart Basket purchases and bills
                </p>
              </div>
              <ArrowRightIcon className="h-5 w-5 text-emerald-700" />
            </Link>
          </div>

          {/* Right: Edit Editable Profile Fields */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-xs sm:p-8">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Update Profile Information
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Updates are saved directly to your Firestore <code className="font-mono">users/{'{uid}'}</code>{' '}
                document.
              </p>

              <form onSubmit={handleSaveProfile} noValidate className="mt-6 space-y-4">
                {errors.form && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                    {errors.form}
                  </div>
                )}

                <div>
                  <label htmlFor="account-name" className="block text-sm font-medium text-slate-700">
                    Full Name
                  </label>
                  <input
                    id="account-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((p) => ({ ...p, fullName: '' }));
                    }}
                    className={`mt-1.5 w-full rounded-xl border px-4 py-2.5 text-sm outline-none focus:ring-2 ${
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
                    htmlFor="account-email"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Email Address (Read-only)
                  </label>
                  <input
                    id="account-email"
                    type="email"
                    value={profile?.email || user?.email || ''}
                    disabled
                    className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm text-slate-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="account-phone"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Phone Number
                  </label>
                  <input
                    id="account-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
                    }}
                    placeholder="9876543210"
                    className={`mt-1.5 w-full rounded-xl border px-4 py-2.5 text-sm outline-none focus:ring-2 ${
                      errors.phone
                        ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200'
                        : 'border-slate-200 bg-slate-50/50 focus:border-emerald-500 focus:bg-white focus:ring-emerald-100'
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs font-medium text-rose-600">{errors.phone}</p>
                  )}
                </div>

                <Button type="submit" size="lg" disabled={isSaving} className="mt-2">
                  {isSaving ? 'Saving Changes...' : 'Save Profile Changes'}
                </Button>

                {saveSuccess && (
                  <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800">
                    <CheckCircleIcon className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{saveSuccess}</span>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
