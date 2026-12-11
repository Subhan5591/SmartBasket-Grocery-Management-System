import { useState } from 'react';

// Renders a grocery product photo with a crisp SVG fallback if offline or image fails to load
export default function ProductImage({ src, alt, category = 'Grocery', className = '' }) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 to-lime-50 text-emerald-700 ${className}`}
      >
        <svg viewBox="0 0 64 64" className="h-12 w-12 opacity-80" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M18 26h28l-3 22H21l-3-22Z" fill="#DCFCE7" />
          <path d="M24 26l4-10M40 26l-4-10" strokeLinecap="round" />
          <circle cx="32" cy="37" r="5" />
        </svg>
        <span className="mt-1 text-[11px] font-medium text-emerald-700/80">{category}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
