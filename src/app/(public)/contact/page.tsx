import type { Metadata } from "next";
import { PageHero, SampleBadge, isHttpUrl } from "@/design-system/ui";
import { ContactForm } from "@/components/public/ContactForm";
import { getSettings, listPublished, type ContactItem } from "@/domain/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contact", description: "Contact the Prodothon 2027 organising team." };

export default async function ContactPage() {
  const [s, contacts] = await Promise.all([getSettings(), listPublished<ContactItem>("contacts")]);
  return (
    <>
      <PageHero art="arcs" eyebrow="Contact" title="Get in touch">
        Questions about an event, sponsorship or registration? Send us a message or reach a coordinator directly.
      </PageHero>
      <section className="section-tight">
        <div className="wrap grid gap-14 lg:grid-cols-[1fr_1fr]">
          <div className="grid gap-8 content-start">
            <h2 className="h2">Coordinators</h2>
            {contacts.length === 0 ? <p className="muted">Coordinator details will be added soon.</p> : (
              <ul className="grid gap-4">
                {contacts.map((c) => (
                  <li key={c.id} className="panel p-5 grid gap-1">
                    <p className="h3">{c.name}</p>
                    <p className="muted text-sm">{c.role}</p>
                    {c.email ? <a className="u-link w-fit" href={`mailto:${c.email}`}>{c.email}</a> : null}
                    {c.phone ? <a className="w-fit" href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phone}</a> : null}
                    {isHttpUrl(c.link) ? <a className="u-link w-fit" href={c.link} target="_blank" rel="noopener noreferrer">{c.link}<span className="sr-only"> (opens in a new tab)</span></a> : null}
                    <SampleBadge show={c.isPlaceholder} />
                  </li>
                ))}
              </ul>
            )}
            <div className="panel-solid p-6 grid gap-2">
              <h3 className="eyebrow">General</h3>
              {s.contactEmail ? <a className="u-link w-fit font-semibold" href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a> : <p className="muted">General email to be announced.</p>}
              {s.contactPhone ? <p>{s.contactPhone}</p> : null}
              {s.address ? <p className="muted whitespace-pre-line">{s.address}</p> : null}
              {isHttpUrl(s.mapUrl) ? <a className="link-arrow w-fit" href={s.mapUrl} target="_blank" rel="noopener noreferrer">Open map ↗<span className="sr-only"> (opens in a new tab)</span></a> : null}
            </div>
          </div>
          <div className="grid gap-6 content-start">
            <h2 className="h2">Send an enquiry</h2>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
