/**
 * Neutral placeholder mark for the site wordmark — NOT an official logo.
 * Official logos are supplied later and live in public/brand (see src/config/brand.ts).
 */
export function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <polygon points="20,2 36,11 36,29 20,38 4,29 4,11" stroke="var(--accent)" strokeWidth="2" />
      <polygon points="20,12 29,28 11,28" stroke="var(--accent-2)" strokeWidth="1.6" />
      <circle cx="20" cy="22" r="2.6" fill="var(--accent)" />
    </svg>
  );
}
