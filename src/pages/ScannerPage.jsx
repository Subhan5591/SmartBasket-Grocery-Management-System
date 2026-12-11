import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarcodeFormat, BrowserMultiFormatReader } from '@zxing/browser';
import ScannerIllustration from '../assets/ScannerIllustration';
import Button from '../components/Button';
import ProductImage from '../components/ProductImage';
import SampleBarcodes from '../components/SampleBarcodes';
import {
  BarcodeIcon,
  CameraIcon,
  CartIcon,
  CheckCircleIcon,
  MinusIcon,
  PlusIcon,
  ShieldCheckIcon,
  StopCircleIcon,
} from '../components/Icons';
import { useCart } from '../context/CartContext';
import {
  enrichProductDisplay,
  findProductByBarcode,
  NEW_CATALOG_PRODUCTS,
} from '../data/products';
import { getProductByBarcode, getProducts } from '../services/productService';

const SUPPORTED_FORMATS = [
  BarcodeFormat.EAN_13,
  BarcodeFormat.EAN_8,
  BarcodeFormat.UPC_A,
  BarcodeFormat.CODE_128,
];

const DUPLICATE_SCAN_COOLDOWN_MS = 2800;

export default function ScannerPage() {
  const { addToCart, totalItems, getItemQuantity, showToast } = useCart();

  // Camera & ZXing refs
  const videoRef = useRef(null);
  const controlsRef = useRef(null);
  const readerRef = useRef(null);
  const lastScanRef = useRef({ code: '', time: 0 });
  const isLookingUpRef = useRef(false);
  const isMountedRef = useRef(true);

  // Camera states
  const [isStartingCamera, setIsStartingCamera] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');

  // Lookup & Firestore catalog states
  const [barcodeInput, setBarcodeInput] = useState('');
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [firestoreProducts, setFirestoreProducts] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  // Scanned product details states
  const [scannedProduct, setScannedProduct] = useState(null);
  const [scanQty, setScanQty] = useState(1);
  const [scanError, setScanError] = useState('');
  const [scanHistory, setScanHistory] = useState([]);

  // Stops camera controls and all active MediaStreamTracks safely
  const stopCamera = useCallback((silent = false) => {
    try {
      if (controlsRef.current) {
        controlsRef.current.stop();
        controlsRef.current = null;
      }
      if (videoRef.current) {
        const stream = videoRef.current.srcObject;
        if (stream && typeof stream.getTracks === 'function') {
          stream.getTracks().forEach((track) => track.stop());
        }
        BrowserMultiFormatReader.cleanVideoSource(videoRef.current);
        videoRef.current.srcObject = null;
      }
      BrowserMultiFormatReader.releaseAllStreams();
    } catch {
      // Ignore cleanup errors if stream was already stopped
    } finally {
      if (isMountedRef.current) {
        setIsCameraActive(false);
        setIsStartingCamera(false);
        if (!silent) {
          showToast('Camera stopped.');
        }
      }
    }
  }, [showToast]);

  // Clean up webcam stream automatically when leaving the scanner page
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopCamera(true);
    };
  }, [stopCamera]);

  // Load verified Firestore products + expanded catalog barcodes for Sample Barcodes
  useEffect(() => {
    let active = true;
    async function loadFirestoreProducts() {
      setLoadingCatalog(true);
      setCatalogError('');
      try {
        const items = await getProducts();
        if (!active) return;
        const enriched = items.map(enrichProductDisplay);
        const existingCodes = new Set(enriched.map((p) => String(p.barcode || '').trim()));
        const pendingLocal = NEW_CATALOG_PRODUCTS.filter(
          (p) => !existingCodes.has(String(p.barcode).trim())
        ).map((p) => ({ ...p, isLocalPreview: true }));
        setFirestoreProducts([...enriched, ...pendingLocal]);
      } catch (err) {
        if (!active) return;
        setCatalogError(
          err?.message || 'Unable to connect to Cloud Firestore products collection.'
        );
      } finally {
        if (active) setLoadingCatalog(false);
      }
    }
    loadFirestoreProducts();
    return () => {
      active = false;
    };
  }, []);

  const recordScan = useCallback((product) => {
    setScannedProduct(product);
    setScanQty(1);
    setScanError('');
    setScanHistory((prev) => {
      const filtered = prev.filter((item) => item.id !== product.id);
      return [product, ...filtered].slice(0, 5);
    });
  }, []);

  const lookupBarcode = useCallback(
    async (rawCode) => {
      const cleaned = String(rawCode || '').trim();
      if (!cleaned) {
        setScanError('Please enter a barcode number to look up a product.');
        return;
      }

      isLookingUpRef.current = true;
      setIsLookingUp(true);
      setScanError('');

      try {
        const firestoreMatch = await getProductByBarcode(cleaned);
        if (!isMountedRef.current) return;

        if (firestoreMatch) {
          const enrichedMatch = enrichProductDisplay(firestoreMatch);
          recordScan(enrichedMatch);
          showToast(`Product found: ${enrichedMatch.name}`);
          return;
        }

        const localCatalogMatch = findProductByBarcode(cleaned);
        if (localCatalogMatch) {
          recordScan({ ...localCatalogMatch, isLocalPreview: true });
          showToast(`Product found (Catalog Preview): ${localCatalogMatch.name}`);
          return;
        }

        setScannedProduct(null);
        setScanError(`Product not found for barcode "${cleaned}".`);
        showToast('Product not found');
      } catch (err) {
        if (!isMountedRef.current) return;
        setScannedProduct(null);
        setScanError(
          `Unable to retrieve product from Firestore: ${err?.message || 'connection error'}`
        );
        showToast('Unable to fetch product from Firestore');
      } finally {
        isLookingUpRef.current = false;
        if (isMountedRef.current) {
          setIsLookingUp(false);
        }
      }
    },
    [recordScan, showToast]
  );

  const handleDetectedBarcode = useCallback(
    (code) => {
      const cleaned = String(code || '').trim();
      if (!cleaned || isLookingUpRef.current) return;

      const now = Date.now();
      if (
        lastScanRef.current.code === cleaned &&
        now - lastScanRef.current.time < DUPLICATE_SCAN_COOLDOWN_MS
      ) {
        return;
      }

      lastScanRef.current = { code: cleaned, time: now };
      setBarcodeInput(cleaned);
      showToast(`Barcode detected: ${cleaned}`);
      lookupBarcode(cleaned);
    },
    [lookupBarcode, showToast]
  );

  const handleStartCamera = async () => {
    if (isCameraActive || isStartingCamera) return;
    setCameraError('');
    setScanError('');

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      const msg =
        'Camera unavailable. Please use localhost or HTTPS in a browser that supports webcam access.';
      setCameraError(msg);
      showToast('Camera unavailable');
      return;
    }

    setIsStartingCamera(true);
    try {
      const reader = new BrowserMultiFormatReader();
      reader.possibleFormats = SUPPORTED_FORMATS;
      readerRef.current = reader;

      const onDecode = (result) => {
        if (!result) return;
        handleDetectedBarcode(result.getText());
      };

      let controls;
      try {
        controls = await reader.decodeFromConstraints(
          {
            video: {
              facingMode: { ideal: 'environment' },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          },
          videoRef.current,
          onDecode
        );
      } catch (constraintErr) {
        // Fallback to default video device if high-res constraints are unsupported
        if (
          constraintErr?.name === 'NotAllowedError' ||
          constraintErr?.name === 'PermissionDeniedError'
        ) {
          throw constraintErr;
        }
        controls = await reader.decodeFromVideoDevice(
          undefined,
          videoRef.current,
          onDecode
        );
      }

      if (!isMountedRef.current) {
        controls?.stop();
        return;
      }

      controlsRef.current = controls;
      setIsCameraActive(true);
      setIsStartingCamera(false);
      showToast('Camera started.');
    } catch (err) {
      stopCamera(true);
      const errName = err?.name || '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setCameraError(
          'Camera permission denied. Please allow camera access in your browser settings and try again.'
        );
        showToast('Camera permission denied');
      } else {
        setCameraError(
          'Unable to access camera. Check that your webcam is connected and not used by another application.'
        );
        showToast('Camera unavailable');
      }
    }
  };

  const handleManualLookup = async (e) => {
    e.preventDefault();
    await lookupBarcode(barcodeInput);
  };

  const handleSampleLookup = async (sampleBarcode) => {
    setBarcodeInput(sampleBarcode);
    await lookupBarcode(sampleBarcode);
  };

  // Stock calculations synced with CartContext
  const inCartQty = scannedProduct ? getItemQuantity(scannedProduct.id) : 0;
  const hasNumericStock = typeof scannedProduct?.stock === 'number';
  const remainingStock = hasNumericStock
    ? Math.max(0, scannedProduct.stock - inCartQty)
    : Infinity;

  const handleAddScannedToCart = () => {
    if (!scannedProduct) return;
    if (hasNumericStock && remainingStock <= 0) {
      showToast(`Maximum available stock (${scannedProduct.stock}) already in your cart.`);
      return;
    }
    const qtyToAdd = hasNumericStock ? Math.min(scanQty, remainingStock) : scanQty;
    const added = addToCart(scannedProduct, qtyToAdd);
    if (added) {
      setScanQty(1);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
            In-Store Smart Checkout
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Smart Barcode Scanner
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Start your webcam to scan real barcodes in real time, or enter a barcode manually to
            retrieve live product details and stock from Cloud Firestore.
          </p>
        </div>

        <Link
          to="/cart"
          className="inline-flex items-center gap-2 self-start rounded-2xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 shadow-xs transition hover:bg-emerald-50"
        >
          <CartIcon className="h-4 w-4" />
          Go to Cart ({totalItems})
        </Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left Column: Live Camera Scanner + Manual Barcode Entry */}
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Live Barcode Scanner
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  isCameraActive
                    ? 'bg-emerald-100 text-emerald-800'
                    : isStartingCamera
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-600'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isCameraActive
                      ? 'animate-ping bg-emerald-600'
                      : isStartingCamera
                        ? 'animate-pulse bg-amber-500'
                        : 'bg-slate-400'
                  }`}
                />
                {isCameraActive
                  ? 'Camera Live'
                  : isStartingCamera
                    ? 'Starting...'
                    : 'Camera Off'}
              </span>
            </div>

            {/* Live Webcam Preview Frame */}
            <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-2xl">
              <video
                ref={videoRef}
                muted
                playsInline
                autoPlay
                className={
                  isCameraActive
                    ? 'h-64 w-full rounded-2xl bg-slate-950 object-cover'
                    : 'hidden'
                }
              />

              {isCameraActive && (
                <>
                  {/* Scanning Frame Overlay */}
                  <div className="pointer-events-none absolute inset-4 rounded-xl border border-emerald-400/40">
                    <span className="absolute top-0 left-0 h-7 w-7 rounded-tl-lg border-t-4 border-l-4 border-emerald-400" />
                    <span className="absolute top-0 right-0 h-7 w-7 rounded-tr-lg border-t-4 border-r-4 border-emerald-400" />
                    <span className="absolute bottom-0 left-0 h-7 w-7 rounded-bl-lg border-b-4 border-l-4 border-emerald-400" />
                    <span className="absolute bottom-0 right-0 h-7 w-7 rounded-br-lg border-b-4 border-r-4 border-emerald-400" />
                    <div className="animate-scan-line absolute right-3 left-3 h-0.5 rounded-full bg-emerald-400 shadow-[0_0_12px_3px_rgba(52,211,153,0.75)]" />
                  </div>
                  <div className="pointer-events-none absolute right-0 bottom-2 left-0 text-center">
                    <span className="rounded-full bg-slate-900/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                      Align barcode inside the frame (EAN-13, EAN-8, UPC-A, Code 128)
                    </span>
                  </div>
                </>
              )}

              {!isCameraActive && <ScannerIllustration isScanning={isStartingCamera} />}
            </div>

            {/* Start / Stop Camera Controls */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              {!isCameraActive ? (
                <Button
                  type="button"
                  onClick={handleStartCamera}
                  disabled={isStartingCamera}
                  size="lg"
                  className="w-full"
                >
                  <CameraIcon className="h-5 w-5" />
                  {isStartingCamera ? 'Requesting Camera...' : 'Start Camera'}
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => stopCamera(false)}
                  size="lg"
                  className="w-full"
                >
                  <StopCircleIcon className="h-5 w-5" />
                  Stop Camera
                </Button>
              )}
            </div>

            {cameraError && (
              <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {cameraError}
              </div>
            )}

            {/* Manual Barcode Entry */}
            <form onSubmit={handleManualLookup} className="mt-6 border-t border-slate-100 pt-6">
              <label
                htmlFor="manual-barcode"
                className="block text-sm font-semibold text-slate-800"
              >
                Manual Barcode Entry
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                Or type a barcode number directly to query Firestore.
              </p>

              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="manual-barcode"
                  type="text"
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  placeholder="Enter barcode e.g. 8901058852349"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 font-mono text-sm text-slate-900 transition outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                />
                <Button type="submit" variant="secondary" disabled={isLookingUp} className="shrink-0">
                  {isLookingUp ? 'Searching...' : 'Look Up'}
                </Button>
              </div>

              {scanError && (
                <p className="mt-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {scanError}
                </p>
              )}
            </form>
          </div>

          {/* Supported Formats & Firestore Note */}
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-white p-4 text-xs text-slate-600 shadow-xs">
            <ShieldCheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold text-slate-800">
                Real-Time Webcam + Cloud Firestore Lookup
              </p>
              <p className="mt-1 leading-relaxed">
                Detected barcodes are queried directly against Cloud Firestore via{' '}
                <code className="rounded bg-slate-100 px-1 py-0.5">getProductByBarcode()</code>.
                Supported formats: EAN-13, EAN-8, UPC-A, and Code 128.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Scanned Product Details Display */}
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Scanned Product Details
              </h2>
              {isLookingUp ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  Retrieving from Firestore...
                </span>
              ) : (
                scannedProduct && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircleIcon className="h-4 w-4" />
                    {scannedProduct.isLocalPreview ? 'Catalog Preview' : 'Firestore Match'}
                  </span>
                )
              )}
            </div>

            {isLookingUp ? (
              <div className="py-12 text-center">
                <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
                <p className="mt-4 text-sm font-medium text-slate-600">
                  Looking up barcode in Cloud Firestore...
                </p>
              </div>
            ) : scannedProduct ? (
              <div className="mt-6">
                <div className="flex flex-col gap-5 sm:flex-row">
                  <div className="h-44 w-full shrink-0 overflow-hidden rounded-2xl bg-emerald-50 sm:w-44">
                    <ProductImage
                      src={scannedProduct.image}
                      alt={scannedProduct.name}
                      category={scannedProduct.category || 'Supermarket'}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-700">
                        {scannedProduct.category || 'Firestore Product'}
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        Barcode: {scannedProduct.barcode}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-bold text-slate-900">
                      {scannedProduct.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-slate-600">
                      Available Stock:{' '}
                      <span
                        className={`font-bold ${
                          hasNumericStock && scannedProduct.stock <= 0
                            ? 'text-rose-600'
                            : 'text-emerald-700'
                        }`}
                      >
                        {hasNumericStock ? scannedProduct.stock : 'Available'}
                      </span>
                      {inCartQty > 0 && (
                        <span className="ml-2 text-slate-500">({inCartQty} already in cart)</span>
                      )}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {scannedProduct.description ||
                        `Verified Firestore item for barcode ${scannedProduct.barcode}.`}
                    </p>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="font-display text-3xl font-extrabold text-emerald-700">
                        ₹{scannedProduct.price}
                      </span>
                      <span className="text-xs text-slate-400">per unit</span>
                    </div>
                  </div>
                </div>

                {/* Quantity + Add Scanned Product to Cart */}
                <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-emerald-100 bg-[#FAFBF8] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-slate-700">Quantity:</span>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1">
                      <button
                        type="button"
                        onClick={() => setScanQty((q) => Math.max(1, q - 1))}
                        aria-label="Decrease scan quantity"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700"
                      >
                        <MinusIcon className="h-4 w-4" />
                      </button>
                      <span className="min-w-7 text-center text-sm font-bold text-slate-900">
                        {scanQty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setScanQty((q) =>
                            hasNumericStock ? Math.min(Math.max(1, remainingStock), q + 1) : q + 1
                          )
                        }
                        disabled={hasNumericStock && scanQty >= remainingStock}
                        aria-label="Increase scan quantity"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <PlusIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <Button
                    type="button"
                    size="lg"
                    disabled={hasNumericStock && remainingStock <= 0}
                    onClick={handleAddScannedToCart}
                  >
                    <CartIcon className="h-5 w-5" />
                    {hasNumericStock && scannedProduct.stock <= 0
                      ? 'Out of Stock'
                      : hasNumericStock && remainingStock <= 0
                        ? 'Max Stock in Cart'
                        : `Add to Cart (₹${scannedProduct.price * scanQty})`}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <BarcodeIcon className="h-7 w-7" />
                </div>
                <p className="mt-4 font-display text-base font-semibold text-slate-800">
                  Ready to Scan
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Click <strong>Start Camera</strong> to scan a barcode, or enter/test a barcode
                  below to view Firestore product details.
                </p>
              </div>
            )}
          </div>

          {/* Recent Scanned Items in Session */}
          {scanHistory.length > 0 && (
            <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xs">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Recently Scanned in This Session
              </h3>
              <div className="mt-3 space-y-2.5">
                {scanHistory.map((item) => {
                  const itemInCart = getItemQuantity(item.id);
                  const itemOutOfStock =
                    typeof item.stock === 'number' && itemInCart >= item.stock;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-2xl border border-slate-100 bg-[#FAFBF8] px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <ProductImage
                          src={item.image}
                          alt={item.name}
                          category={item.category || 'Supermarket'}
                          className="h-10 w-10 rounded-xl object-cover"
                        />
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{item.name}</p>
                          <p className="font-mono text-[11px] text-slate-400">
                            #{item.barcode}
                            {typeof item.stock === 'number' ? ` • Stock: ${item.stock}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-display text-sm font-bold text-slate-900">
                          ₹{item.price}
                        </span>
                        <button
                          type="button"
                          disabled={itemOutOfStock}
                          onClick={() => addToCart(item, 1)}
                          className="cursor-pointer rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {itemOutOfStock ? 'Max' : '+ Add'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sample Code 128 Barcodes Section for Firestore Products */}
      <SampleBarcodes
        products={firestoreProducts}
        loading={loadingCatalog}
        error={catalogError}
        onLookup={handleSampleLookup}
      />
    </section>
  );
}
