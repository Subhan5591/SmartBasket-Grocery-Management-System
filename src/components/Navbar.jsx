import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import SmartBasketLogo from '../assets/SmartBasketLogo';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { BarcodeIcon, CartIcon, CloseIcon, MenuIcon } from './Icons';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems, showToast } = useCart();
  const { user, profile, isLoggedIn, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      setMobileOpen(false);
      showToast('Signed out of Smart Basket');
      navigate('/');
    } catch {
      showToast('Unable to sign out right now.');
    }
  };

  // Handles Home sections ("About" and "Contact") smoothly from any route
  const handleSectionLink = (sectionId) => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(`/#${sectionId}`);
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-emerald-700 font-semibold' : 'text-slate-600 hover:text-emerald-700'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 focus:outline-none"
        >
          <SmartBasketLogo className="h-9 w-9 shadow-sm shadow-emerald-600/20 rounded-xl" />
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              Smart <span className="text-emerald-600">Basket</span>
            </span>
            <span className="hidden text-[10px] font-medium tracking-wider text-slate-400 uppercase sm:block">
              Fresh &amp; Queue-Free
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary Navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Products
          </NavLink>
          <NavLink to="/scanner" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5">
              <BarcodeIcon className="h-4 w-4 text-emerald-600" />
              Smart Scanner
            </span>
          </NavLink>
          <button
            type="button"
            onClick={() => handleSectionLink('about')}
            className="cursor-pointer text-sm font-medium text-slate-600 transition-colors hover:text-emerald-700"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('contact')}
            className="cursor-pointer text-sm font-medium text-slate-600 transition-colors hover:text-emerald-700"
          >
            Contact
          </button>
        </nav>

        {/* Right Actions: Cart + Auth Buttons */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            to="/cart"
            aria-label="Shopping Cart"
            className="relative inline-flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2 text-sm font-semibold text-emerald-800 transition hover:border-emerald-200 hover:bg-emerald-100"
          >
            <CartIcon className="h-5 w-5 text-emerald-700" />
            <span className="hidden sm:inline">Cart</span>
            <span
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold ${
                totalItems > 0
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-200/80 text-emerald-800'
              }`}
            >
              {totalItems}
            </span>
          </Link>

          <div className="hidden items-center gap-2 md:flex">
            {isLoggedIn ? (
              <>
                <Link
                  to="/account"
                  className="max-w-36 truncate rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                >
                  Hi, {profile?.name || user?.displayName || user?.email}
                </Link>
                <Link
                  to="/orders"
                  className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-emerald-700"
                >
                  Orders
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cursor-pointer rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-rose-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-emerald-700"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex cursor-pointer items-center justify-center rounded-xl p-2 text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700 md:hidden"
          >
            {mobileOpen ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-emerald-100 bg-white px-4 pt-3 pb-5 shadow-lg md:hidden">
          <nav className="flex flex-col space-y-1">
            <NavLink
              to="/"
              end
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-emerald-50 text-emerald-700 font-semibold' : 'text-slate-700'
                }`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/products"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-emerald-50 text-emerald-700 font-semibold' : 'text-slate-700'
                }`
              }
            >
              Products
            </NavLink>
            <NavLink
              to="/scanner"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-emerald-50 text-emerald-700 font-semibold' : 'text-slate-700'
                }`
              }
            >
              <BarcodeIcon className="h-4 w-4 text-emerald-600" />
              Smart Scanner
            </NavLink>
            <button
              type="button"
              onClick={() => handleSectionLink('about')}
              className="rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-emerald-50"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('contact')}
              className="rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-emerald-50"
            >
              Contact
            </button>
          </nav>

          <div className="mt-4 border-t border-slate-100 pt-4">
            {isLoggedIn ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    className="truncate text-sm font-semibold text-emerald-800 hover:underline"
                  >
                    {profile?.name || user?.displayName || user?.email}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Logout
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-emerald-50 px-3 py-2 text-center text-xs font-semibold text-emerald-800"
                  >
                    My Account
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-center text-xs font-semibold text-slate-700"
                  >
                    Order History
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-emerald-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
