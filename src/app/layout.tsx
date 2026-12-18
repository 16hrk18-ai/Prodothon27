import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import { env } from "@/config/env";
import { SITE_NAME } from "@/config/site";
import { THEME_INIT_SCRIPT } from "@/design-system/ThemeProvider";
import { ToastProvider } from "@/design-system/Toast";

export const metadata: Metadata = {
  // Never hardcode the final college domain: set NEXT_PUBLIC_SITE_URL at deploy time.
  metadataBase: new URL(env.siteUrl || "http://localhost:3000"),
  title: { default: `${SITE_NAME} — Beyond the ordinary.`, template: `%s · ${SITE_NAME}` },
  description: "Prodothon 2027 — an event by PSG College of Technology. Beyond the ordinary.",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Beyond the ordinary.`,
    description: "An event by PSG College of Technology.",
    images: [{ url: "/placeholders/og-image.svg", width: 1200, height: 630, alt: "Prodothon 2027 — Beyond the ordinary." }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B0D0F",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="graphite" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
