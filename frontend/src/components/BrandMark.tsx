export function BrandMonogram({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className="brand-monogram-svg"
    >
      <rect
        x="1.25"
        y="1.25"
        width="37.5"
        height="37.5"
        rx="8.75"
        className="brand-monogram-frame"
        strokeWidth="1.5"
      />
      {/* Architectural P stem + bowl */}
      <path
        d="M11 29V11h6.5a5.5 5.5 0 0 1 0 11H11"
        className="brand-monogram-p"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Interlocking D curve */}
      <path
        d="M21.5 11H24a6.5 6.5 0 0 1 6.5 6.5v5A6.5 6.5 0 0 1 24 29h-2.5"
        className="brand-monogram-d"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Accent precision node */}
      <circle cx="22.5" cy="20" r="1.75" className="brand-monogram-dot" />
    </svg>
  );
}

export function BrandWordmark({
  compact = false,
  size = 32,
}: {
  compact?: boolean;
  size?: number;
}) {
  return (
    <span className={compact ? "brand-lockup compact" : "brand-lockup"}>
      <BrandMonogram size={size} />
      <span className="brand-name">
        Parth Dhote<span className="wordmark-dot">.</span>
      </span>
    </span>
  );
}
