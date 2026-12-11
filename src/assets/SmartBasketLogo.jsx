// Reusable Smart Basket brand logo mark (fresh green supermarket basket + scan spark)
export default function SmartBasketLogo({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="12" fill="#16A34A" />
      <path
        d="M12 17L15.5 11M28 17L24.5 11"
        stroke="#DCFCE7"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M9.5 17H30.5L28.3 27.6C28 29 26.8 30 25.3 30H14.7C13.2 30 12 29 11.7 27.6L9.5 17Z"
        fill="#FFFFFF"
        fillOpacity="0.16"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 21.5V25.5M20 20.5V26.5M24.5 21.5V25.5"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}
