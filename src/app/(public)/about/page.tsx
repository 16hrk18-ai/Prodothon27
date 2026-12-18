import type { Metadata } from "next";
import { PageHero, SampleBadge } from "@/design-system/ui";
import { Reveal } from "@/design-system/Reveal";
import { Img } from "@/components/public/blocks";
import { getSettings, listPublished, type TeamItem } from "@/domain/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "About", description: "About Prodothon 2027, its vision, mission and the organising team." };

export default async function AboutPage() {
  const [s, team] = await Promise.all([getSettings(), listPublished<TeamItem>("team")]);
  return (
    <>
      <PageHero art="iso" eyebrow="About" title="About Prodothon">
        {s.aboutText}
      </PageHero>

      <section className="section" aria-label="Vision and mission">
        <div className="wrap grid gap-6 md:grid-cols-2">
          {[
            ["Vision", s.vision],
            ["Mission", s.mission],
          ].map(([t, body], i) => (
            <Reveal key={t} delay={i * 100}>
              <article className="panel p-8 md:p-12 h-full grid gap-5 content-start">
                <h2 className="h2">{t}</h2>
                <p className="lead" style={{ color: "var(--fg)" }}>{body}</p>
                <SampleBadge show={s.isPlaceholder} />
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section surface" aria-labelledby="inst">
        <div className="wrap grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="grid gap-4 content-start">
            <span className="eyebrow">Organising institution</span>
            <h2 id="inst" className="h2">{s.institutionName || "PSG College of Technology"}</h2>
          </div>
          <div className="grid gap-4">
            <p className="lead" style={{ color: "var(--fg)" }}>{s.institutionText}</p>
            <SampleBadge show={s.isPlaceholder} />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="team">
        <div className="wrap grid gap-10">
          <div className="grid gap-4">
            <span className="eyebrow">Organising team</span>
            <h2 id="team" className="h2">The people making it happen</h2>
          </div>
          {team.length === 0 ? (
            <p className="muted">Team details will be added soon.</p>
          ) : (
            <ul className="grid gap-8 grid-cols-2 lg:grid-cols-4">
              {team.map((m, i) => (
                <li key={m.id}>
                  <Reveal delay={i * 70}>
                    <div className="grid gap-3">
                      <Img src={m.photo || "/placeholders/avatar.svg"} alt={`Portrait of ${m.name}`} className="person-photo" w={400} h={400} />
                      <h3 className="h3">{m.name}</h3>
                      <p className="font-semibold text-sm">{m.role}</p>
                      {m.bio ? <p className="muted text-sm">{m.bio}</p> : null}
                      <SampleBadge show={m.isPlaceholder} />
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
