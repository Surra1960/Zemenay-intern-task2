export function HorseMark({ size = 20, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {/* Pixelated geometric horse silhouette matching site brand mark */}
      <path d="M10 3h2v2h2V3h2v4l2 2v3h-3v-1h-2v3h5l2 2v5h-2v-3h-2v3h-2v-4h-3v4H9v-4H7v4H5v-6l2-3V6l3-3Zm3 4h-1v1h1V7Z" />
    </svg>
  );
}

export function ArrowUpRightIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SocialGlyph({ id, size = 14 }) {
  switch (id) {
    case "linkedin":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M3.2 2A1.2 1.2 0 1 0 3.2 4.4 1.2 1.2 0 1 0 3.2 2ZM2.2 5.6h2V14h-2V5.6Zm4.2 0h1.9v1.1c.4-.7 1.2-1.3 2.4-1.3 1.9 0 3.1 1.2 3.1 3.5V14h-2V9.4c0-1.2-.5-2-1.5-2s-1.9.7-1.9 2V14h-2V5.6Z" />
        </svg>
      );
    case "x":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M12.6 2h2l-4.4 5 5.2 7h-4l-3.2-4.2L4.6 14h-2l4.7-5.4L2.3 2h4.1l2.9 3.8L12.6 2Zm-.7 10.8h1.1L5.9 3.1H4.7l7.2 9.7Z" />
        </svg>
      );
    case "github":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M8 1.5a6.5 6.5 0 0 0-2.05 12.67c.32.06.44-.14.44-.31v-1.1c-1.8.39-2.18-.87-2.18-.87-.3-.75-.72-.95-.72-.95-.59-.4.04-.39.04-.39.65.05 1 .67 1 .67.58 1 1.52.71 1.89.54.06-.42.23-.71.41-.87-1.44-.16-2.95-.72-2.95-3.2 0-.71.25-1.29.67-1.74-.07-.17-.29-.83.06-1.72 0 0 .55-.18 1.79.66a6.2 6.2 0 0 1 3.26 0c1.24-.84 1.79-.66 1.79-.66.35.89.13 1.55.06 1.72.42.45.67 1.03.67 1.74 0 2.49-1.51 3.04-2.96 3.2.23.2.44.6.44 1.21v1.79c0 .17.12.37.45.31A6.5 6.5 0 0 0 8 1.5Z"
          />
        </svg>
      );
    case "instagram":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="2.2" y="2.2" width="11.6" height="11.6" rx="3.2" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="8" cy="8" r="2.7" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="11.5" cy="4.5" r="0.8" fill="currentColor" />
        </svg>
      );
    case "email":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="2" y="3.2" width="12" height="9.6" rx="1.8" stroke="currentColor" strokeWidth="1.4" />
          <path d="M2.6 4.2 8 8.6l5.4-4.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
}
