import { useRef, useState } from 'react';
import BarcodeCanvas from './BarcodeCanvas';
import { DownloadIcon } from './Icons';

function BarcodeCanvasCard({ product, onLookup }) {
  const canvasRef = useRef(null);
  const [renderError, setRenderError] = useState('');

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const pngUrl = canvasRef.current.toDataURL('image/png');
    const safeName = String(product.name || 'product')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `smart-basket-${safeName}-${product.barcode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col justify-between rounded-3xl border border-emerald-100 bg-white p-5 shadow-xs transition hover:border-emerald-200 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
              {product.category || 'Supermarket'}
            </span>
            <h3 className="mt-1 font-display text-base font-bold text-slate-900">
              {product.name}
            </h3>
            <p className="mt-0.5 font-mono text-xs font-semibold text-emerald-700">
              Barcode: {product.barcode}
            </p>
          </div>
          <div className="text-right">
            <span className="font-display text-base font-bold text-slate-900">
              ₹{product.price}
            </span>
            {typeof product.stock === 'number' && (
              <span className="block text-[11px] font-medium text-slate-400">
                Stock: {product.stock}
              </span>
            )}
          </div>
        </div>

        {/* High-contrast white-background Code 128 barcode canvas for phone camera scanning */}
        <div className="mt-4 flex min-h-36 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-3">
          <BarcodeCanvas
            barcode={product.barcode}
            canvasRef={canvasRef}
            onError={setRenderError}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleDownload}
          disabled={Boolean(renderError)}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <DownloadIcon className="h-4 w-4" />
          Download Barcode
        </button>

        {onLookup && (
          <button
            type="button"
            onClick={() => onLookup(product.barcode)}
            className="cursor-pointer rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            Test Lookup
          </button>
        )}
      </div>
    </div>
  );
}

export default function SampleBarcodes({
  products = [],
  loading = false,
  error = '',
  onLookup,
}) {
  return (
    <section className="mt-10 rounded-3xl border border-emerald-100 bg-white/90 p-6 shadow-sm sm:p-8">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
            Code 128 Scannable Barcodes
          </span>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900 sm:text-2xl">
            Product Barcodes ({products.length} items)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Download any Code 128 barcode image onto your phone or open it on another screen, then
            hold it in front of your laptop webcam after clicking <strong>Start Camera</strong>.
          </p>
        </div>

        <span className="inline-flex self-start rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
          Format: CODE 128
        </span>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-60 animate-pulse rounded-3xl border border-slate-100 bg-slate-50 p-5"
            />
          ))}
        </div>
      ) : error && products.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          <p className="font-semibold">Unable to load products for Sample Barcodes</p>
          <p className="mt-1 text-xs">{error}</p>
        </div>
      ) : products.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          No products available to display barcodes.
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <BarcodeCanvasCard
              key={product.id || product.barcode}
              product={product}
              onLookup={onLookup}
            />
          ))}
        </div>
      )}
    </section>
  );
}
