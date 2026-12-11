import { useEffect, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';

// Reusable Code 128 barcode renderer using JsBarcode on a crisp white canvas
export default function BarcodeCanvas({
  barcode,
  compact = false,
  canvasRef: externalRef,
  onError,
  className = '',
}) {
  const internalRef = useRef(null);
  const targetRef = externalRef || internalRef;
  const [renderError, setRenderError] = useState('');

  useEffect(() => {
    if (!targetRef.current || !barcode) return;
    try {
      JsBarcode(targetRef.current, String(barcode).trim(), {
        format: 'CODE128',
        width: compact ? 1.45 : 2.8,
        height: compact ? 36 : 100,
        displayValue: true,
        fontSize: compact ? 11 : 16,
        fontOptions: 'bold',
        textMargin: compact ? 3 : 6,
        margin: compact ? 6 : 16,
        background: '#ffffff',
        lineColor: '#000000',
      });
      setRenderError('');
      if (onError) onError('');
    } catch (err) {
      const msg = err?.message || 'Unable to generate barcode.';
      setRenderError(msg);
      if (onError) onError(msg);
    }
  }, [barcode, compact, targetRef, onError]);

  if (renderError) {
    return <p className="text-[11px] text-rose-600">{renderError}</p>;
  }

  return (
    <canvas
      ref={targetRef}
      aria-label={`Code 128 barcode ${barcode}`}
      className={`h-auto max-w-full ${className}`}
    />
  );
}
