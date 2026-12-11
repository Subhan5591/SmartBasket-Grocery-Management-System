// Barcode scanning illustration used on the Smart Scanner page
export default function ScannerIllustration({ isScanning = false }) {
  return (
    <div className="relative mx-auto flex h-64 w-full max-w-md flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-emerald-300 bg-gradient-to-b from-emerald-50/80 via-white to-emerald-50/50 p-6">
      {/* Scanner corner brackets */}
      <span className="absolute top-4 left-4 h-7 w-7 rounded-tl-lg border-t-4 border-l-4 border-emerald-600" />
      <span className="absolute top-4 right-4 h-7 w-7 rounded-tr-lg border-t-4 border-r-4 border-emerald-600" />
      <span className="absolute bottom-4 left-4 h-7 w-7 rounded-bl-lg border-b-4 border-l-4 border-emerald-600" />
      <span className="absolute bottom-4 right-4 h-7 w-7 rounded-br-lg border-b-4 border-r-4 border-emerald-600" />

      {/* Animated laser beam */}
      <div
        className={`pointer-events-none absolute right-6 left-6 h-0.5 rounded-full bg-emerald-500 shadow-[0_0_12px_3px_rgba(16,185,129,0.55)] ${
          isScanning ? 'animate-scan-line opacity-100' : 'top-1/2 opacity-40'
        }`}
      />

      {/* Crisp barcode SVG illustration */}
      <svg
        viewBox="0 0 220 96"
        className="h-28 w-56 text-slate-800"
        fill="currentColor"
        aria-label="Barcode illustration"
      >
        <rect x="12" y="10" width="4" height="62" rx="1" />
        <rect x="20" y="10" width="2" height="62" rx="1" />
        <rect x="27" y="10" width="7" height="62" rx="1" />
        <rect x="38" y="10" width="3" height="62" rx="1" />
        <rect x="46" y="10" width="5" height="62" rx="1" />
        <rect x="55" y="10" width="2" height="62" rx="1" />
        <rect x="62" y="10" width="8" height="62" rx="1" />
        <rect x="75" y="10" width="3" height="62" rx="1" />
        <rect x="83" y="10" width="4" height="62" rx="1" />
        <rect x="92" y="10" width="7" height="62" rx="1" />
        <rect x="104" y="10" width="2" height="62" rx="1" />
        <rect x="111" y="10" width="5" height="62" rx="1" />
        <rect x="121" y="10" width="3" height="62" rx="1" />
        <rect x="129" y="10" width="8" height="62" rx="1" />
        <rect x="142" y="10" width="2" height="62" rx="1" />
        <rect x="149" y="10" width="6" height="62" rx="1" />
        <rect x="160" y="10" width="3" height="62" rx="1" />
        <rect x="168" y="10" width="5" height="62" rx="1" />
        <rect x="178" y="10" width="2" height="62" rx="1" />
        <rect x="185" y="10" width="7" height="62" rx="1" />
        <rect x="197" y="10" width="3" height="62" rx="1" />
        <rect x="204" y="10" width="4" height="62" rx="1" />
        <text
          x="110"
          y="88"
          textAnchor="middle"
          fontSize="12"
          fontFamily="monospace"
          letterSpacing="3"
          fill="#475569"
        >
          8 901001 00101
        </text>
      </svg>

      <p className="mt-2 text-xs font-medium text-emerald-700">
        {isScanning
          ? 'Scanning barcode signal...'
          : 'Camera & hardware scanner ready for integration'}
      </p>
    </div>
  );
}
