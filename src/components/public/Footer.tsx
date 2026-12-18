import Link from "next/link";
import { ALL_NAV, ORGANISER } from "@/config/site";
import { BRAND_ASSETS } from "@/config/brand";
import type { BrochureItem, Settings } from "@/domain/content";
import { NewsletterForm } from "./NewsletterForm";
import { isHttpUrl } from "@/design-system/ui";

export function Footer({ settings, brochure }: { settings: Settings; brochure: BrochureItem | null }) {
  const socials = [
    ["Instagram", settings.instagram],
    ["LinkedIn", settings.linkedin],
    ["YouTube", settings.youtube],
    ["X / Twitter", settings.twitter],
    ["Facebook", settings.facebook],
  ].filter(([, url]) => isHttpUrl(url as string)) as [string, string][];

  return (
    <footer className="surface" style={{ borderTop: "1px solid var(--line)" }}>
      <div className="wrap section-tight grid gap-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div className="grid gap-6 content-start">
            <p className="display foot-brand">
              Prodothon <span style={{ color: "var(--accent-text)" }}>’27</span>
            </p>
            <p className="muted max-w-md">An event organised by {ORGANISER}.</p>
            <NewsletterForm />
          </div>
          <nav aria-label="Footer" className="grid gap-2 content-start">
            <p className="eyebrow mb-2">Explore</p>
            {ALL_NAV.map((n) => (
              <Link key={n.href} href={n.href} className="font-medium w-fit hover:underline" style={{ textDecorationColor: "var(--accent)", textDecorationThickness: 2 }}>
                {n.label}
              </Link>
            ))}
            {brochure && brochure.fileUrl ? (
              <a href={brochure.fileUrl} download className="font-medium w-fit hover:underline" style={{ textDecorationColor: "var(--accent)", textDecorationThickness: 2 }}>
                Download brochure ↓
              </a>
            ) : null}
          </nav>
          <div className="grid gap-4 content-start">
            <p className="eyebrow mb-2">Connect</p>
            {settings.contactEmail ? (
              <a className="font-medium w-fit u-link" href={`mailto:${settings.contactEmail}`}>
                {settings.contactEmail}
              </a>
            ) : (
              <p className="muted">Contact email to be announced.</p>
            )}
            {settings.contactPhone ? <p>{settings.contactPhone}</p> : null}
            {settings.address ? <p className="muted whitespace-pre-line">{settings.address}</p> : null}
            {socials.length > 0 ? (
              <ul className="flex flex-wrap gap-2" aria-label="Social media">
                {socials.map(([name, url]) => (
                  <li key={name}>
                    <a className="chip inline-flex items-center" href={url} target="_blank" rel="noopener noreferrer">
                      {name}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted text-sm">Social links will appear here once added in the dashboard.</p>
            )}
          </div>
        </div>

        <div className="hairline pt-8 grid gap-6">
          <ul className="flex flex-wrap items-center gap-x-10 gap-y-5" aria-label="Organisers and logos">
            {BRAND_ASSETS.filter((b) => b.key !== "prodothon").map((b) => (
              <li key={b.key}>
                {/* Official logos replace these placeholders; never recolour or distort. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.src} alt={b.label + (b.isPlaceholder ? " (logo placeholder)" : "")} height={44} style={{ height: 44, width: "auto", color: "var(--fg)" }} loading="lazy" />
              </li>
            ))}
          </ul>
          <div className="flex flex-col sm:flex-row justify-between gap-2 text-sm muted">
            <p>© 2027 Prodothon · {ORGANISER}</p>
            <p>
              <Link href="/admin/login" className="hover:underline">
                Organiser login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
