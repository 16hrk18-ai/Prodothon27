export const SITE_NAME = "Prodothon 2027";
export const ORGANISER = "PSG College of Technology";
export const HEADLINE = "Beyond the ordinary.";

export interface NavItem {
  href: string;
  label: string;
}

export const PRIMARY_NAV: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/events", label: "Events" },
  { href: "/schedule", label: "Schedule" },
  { href: "/sponsors", label: "Sponsors" },
];

export const MORE_NAV: NavItem[] = [
  { href: "/workshops", label: "Workshops" },
  { href: "/speakers", label: "Speakers & Judges" },
  { href: "/editions", label: "Previous Editions" },
  { href: "/announcements", label: "Announcements" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" },
];

export const ALL_NAV: NavItem[] = [...PRIMARY_NAV, ...MORE_NAV];
