import { useCart } from '../context/CartContext';
import BarcodeCanvas from './BarcodeCanvas';
import ProductImage from './ProductImage';
import { MinusIcon, PlusIcon, CartIcon } from './Icons';

export default function ProductCard({ product }) {
  const { addToCart, getItemQuantity, increaseQuantity, decreaseQuantity, removeFromCart } =
    useCart();
  const qtyInCart = getItemQuantity(product.id);
  const category = product.category || 'Supermarket';
  const unit = product.unit || 'Standard Pack';
  const description = product.description || `Barcode: ${product.barcode}`;
  const hasStockField = typeof product.stock === 'number';
  const isOutOfStock = hasStockField && product.stock <= 0;
  const reachedMaxStock = hasStockField && qtyInCart >= product.stock;

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-950/5">
      {/* Product image wrapper */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-white">
        <ProductImage
          src={product.image}
          alt={product.name}
          category={category}
          className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-105"
        />

        {product.badge && (
          <span className="absolute top-3 left-3 rounded-full bg-emerald-50/95 px-3 py-1 text-[11px] font-semibold text-emerald-700 shadow-xs backdrop-blur-sm">
            {product.badge}
          </span>
        )}
      </div>

      {/* Product info */}
      <div className="flex flex-1 flex-col border-t border-slate-100 p-5">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            {category}
          </span>
          <span className="text-xs font-medium text-slate-400">
            {hasStockField ? `Stock: ${product.stock}` : unit}
          </span>
        </div>

        <h3 className="font-display text-base font-semibold text-slate-900 transition-colors group-hover:text-emerald-700">
          {product.name}
        </h3>

        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
          {description}
        </p>

        {/* Scannable Code 128 barcode & number below product details */}
        {product.barcode && (
          <div className="mt-3 flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-[#FAFBF8] px-2 py-2">
            <BarcodeCanvas barcode={product.barcode} compact />
          </div>
        )}

        {/* Price + Add to Cart action */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div>
            <span className="block text-[11px] font-medium text-slate-400">
              {unit ? `Price (${unit})` : 'Price'}
            </span>
            <span className="font-display text-xl font-bold text-slate-900">
              ₹{product.price}
            </span>
          </div>

          {isOutOfStock ? (
            <span className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600">
              Out of Stock
            </span>
          ) : qtyInCart === 0 ? (
            <button
              type="button"
              onClick={() => addToCart(product, 1)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition-all hover:bg-emerald-700 active:scale-95"
            >
              <CartIcon className="h-4 w-4" />
              Add to Cart
            </button>
          ) : (
            <div className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 p-1">
              <button
                type="button"
                onClick={() =>
                  qtyInCart <= 1 ? removeFromCart(product.id) : decreaseQuantity(product.id)
                }
                aria-label={`Decrease ${product.name} quantity`}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-white text-emerald-700 shadow-xs transition hover:bg-emerald-600 hover:text-white"
              >
                <MinusIcon className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-6 text-center text-xs font-bold text-emerald-900">
                {qtyInCart}
              </span>
              <button
                type="button"
                onClick={() => increaseQuantity(product.id)}
                disabled={reachedMaxStock}
                aria-label={`Increase ${product.name} quantity`}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-white text-emerald-700 shadow-xs transition hover:bg-emerald-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <PlusIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
