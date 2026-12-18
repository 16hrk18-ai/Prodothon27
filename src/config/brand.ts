/**
 * Official brand asset slots. Files live in /public/brand. They are currently
 * clearly-labelled PLACEHOLDERS. When the official SVGs arrive, drop them in
 * with the non-placeholder filenames and flip `isPlaceholder` to false.
 * Never redraw, recolour or distort official logos.
 */
export interface BrandAsset {
  key: string;
  label: string;
  src: string;
  isPlaceholder: boolean;
}

export const BRAND_ASSETS: BrandAsset[] = [
  { key: "psg", label: "PSG College of Technology", src: "/brand/psg-college-of-technology-logo.PLACEHOLDER.svg", isPlaceholder: true },
  { key: "psg100", label: "PSG 100 Years", src: "/brand/psg-100-years-logo.PLACEHOLDER.svg", isPlaceholder: true },
  { key: "psg75", label: "PSG 75 Years", src: "/brand/psg-75-years-logo.PLACEHOLDER.svg", isPlaceholder: true },
  { key: "dept", label: "Production Engineering Department", src: "/brand/production-engineering-department-logo.PLACEHOLDER.svg", isPlaceholder: true },
  { key: "prodothon", label: "Prodothon", src: "/brand/prodothon-logo.PLACEHOLDER.svg", isPlaceholder: true },
];

export const brand = (key: string) => BRAND_ASSETS.find((b) => b.key === key)!;
