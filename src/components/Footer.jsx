import { Link } from 'react-router-dom';
import SmartBasketLogo from '../assets/SmartBasketLogo';

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-emerald-100 bg-white text-slate-600">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand overview */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <SmartBasketLogo className="h-9 w-9" />
              <span className="font-display text-lg font-bold text-slate-900">
                Smart <span className="text-emerald-600">Basket</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-500">
              A smart supermarket shopping experience built to eliminate billing queues. Browse
              aisles, scan product barcodes, track your live bill, and check out in seconds.
            </p>
            {/* Social links */}
            <div className="flex items-center gap-3 pt-1">
              {[
                { label: 'Instagram', href: 'https://instagram.com', text: 'IG' },
                { label: 'LinkedIn', href: 'https://linkedin.com', text: 'IN' },
                { label: 'X / Twitter', href: 'https://x.com', text: 'X' },
                { label: 'YouTube', href: 'https://youtube.com', text: 'YT' },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  {social.text}
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-display text-sm font-semibold text-slate-900">Quick Links</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="transition hover:text-emerald-700">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="transition hover:text-emerald-700">
                  Browse Groceries
                </Link>
              </li>
              <li>
                <Link to="/scanner" className="transition hover:text-emerald-700">
                  Smart Barcode Scanner
                </Link>
              </li>
              <li>
                <Link to="/cart" className="transition hover:text-emerald-700">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="transition hover:text-emerald-700">
                  Express Checkout
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Account */}
          <div>
            <h4 className="font-display text-sm font-semibold text-slate-900">Account &amp; Categories</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="transition hover:text-emerald-700">
                  Customer Login
                </Link>
              </li>
              <li>
                <Link to="/signup" className="transition hover:text-emerald-700">
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=Fruits"
                  className="transition hover:text-emerald-700"
                >
                  Fresh Fruits &amp; Vegetables
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=Dairy%20Products"
                  className="transition hover:text-emerald-700"
                >
                  Dairy &amp; Beverages
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact details */}
          <div>
            <h4 className="font-display text-sm font-semibold text-slate-900">Contact Us</h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-500">
              <li>
                <span className="block font-medium text-slate-700">Support Email</span>
                <a
                  href="mailto:support@smartbasket.in"
                  className="text-emerald-700 hover:underline"
                >
                  support@smartbasket.in
                </a>
              </li>
              <li>
                <span className="block font-medium text-slate-700">Helpline</span>
                <span>+91 98765 43210 (8:00 AM – 10:00 PM)</span>
              </li>
              <li>
                <span className="block font-medium text-slate-700">Store Hub</span>
                <span>Smart Basket Supermarket, MG Road, Bengaluru</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Smart Basket. Built for faster, smarter grocery shopping.</p>
          <p>Frontend Ready for Firebase Auth &amp; Firestore Integration</p>
        </div>
      </div>
    </footer>
  );
}
