import { useCart } from '../context/CartContext';
import { CheckCircleIcon } from './Icons';

// Floating toast banner triggered whenever items are added to the Smart Basket
export default function Toast() {
  const { toastMessage } = useCart();

  if (!toastMessage) return null;

  return (
    <div className="pointer-events-none fixed right-4 bottom-5 z-50 flex justify-end sm:right-6 sm:bottom-6">
      <div className="animate-fade-up flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-900 px-4 py-3 text-sm font-medium text-white shadow-xl shadow-emerald-900/20">
        <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-300" />
        <span>{toastMessage}</span>
      </div>
    </div>
  );
}
