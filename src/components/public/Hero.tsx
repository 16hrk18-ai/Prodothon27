"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useEffect, useLayoutEffect, useState } from "react";
import { OrbitalDiagram } from "@/design-system/art";
import { EventRadar, type RadarEvent } from "./EventRadar";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

interface HeroProps {
  tagline: string;
  subline: string;
  datesText: string;
  venueText: string;
  registrationOpen: boolean;
  brochureUrl?: string;
  /** Published events: each becomes a clickable dot on the radar. */
  radarEvents?: RadarEvent[];
}

/**
 * Opening sequence: shapes assemble (phase 0→1→2), then the headline reveals word by word, then supporting info + CTAs.
 * Server HTML = final state (content is always accessible). The sequence only plays for visitors who allow motion,
 * once per browser session, and never blocks links or scrolling. Art drifts subtly on scroll (parallax).
 */
export function Hero({ tagline, subline, datesText, venueText, registrationOpen, brochureUrl, radarEvents = [] }: HeroProps) {
  const words = tagline.trim().split(/\s+/).filter(Boolean);
  const [phase, setPhase] = useState(2);
  const [shown, setShown] = useState(words.length);
  const [info, setInfo] = useState(true);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const artY = useTransform(scrollY, [0, 700], [0, reduce ? 0 : 70]);

  useIsoLayoutEffect(() => {
    let skip = false;
    try {
      skip = window.matchMedia("(prefers-reduced-motion: reduce)").matches || sessionStorage.getItem("prodothon-hero-seen") === "1";
    } catch {
      /* ignore */
    }
    if (skip) return;

    setPhase(0);
    setShown(0);
    setInfo(false);
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    at(150, () => setPhase(1));
    at(900, () => setPhase(2));
    words.forEach((_, i) => at(1400 + i * 340, () => setShown(i + 1)));
    at(1400 + words.length * 340 + 300, () => {
      setInfo(true);
      try {
        sessionStorage.setItem("prodothon-hero-seen", "1");
      } catch {
        /* ignore */
      }
    });
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="hero" data-info={info} aria-labelledby="hero-title">
      <div className="wrap">
        <div className="hero-top">
          <span className="eyebrow">Prodothon 2027</span>
          <span className="hud">
            <span className="dot-live" aria-hidden="true" />
            PSG College of Technology
          </span>
        </div>

        <div className="hero-main">
          <h1 id="hero-title" className="display hero-title">
            {words.map((w, i) => (
              <span key={`${w}-${i}`} style={{ display: "contents" }}>
                <span className={`w ${i === words.length - 1 ? "acc" : ""}`}>
                  <span style={i < shown ? undefined : ({ ["--wy" as string]: "105%", ["--wo" as string]: 0 } as React.CSSProperties)}>{w}</span>
                </span>
                {/* real space between words so the heading reads "Beyond the ordinary." to assistive tech */}
                {i < words.length - 1 ? " " : null}
              </span>
            ))}
          </h1>

          <span className="hero-rule" aria-hidden="true" />
          <div className="hero-info">
            <p className="lead">{subline}</p>
            <div className="hero-meta">
              <div>
                <b>When</b>
                {datesText || "Dates to be announced"}
              </div>
              <div>
                <b>Where</b>
                {venueText || "To be announced"}
              </div>
              <div>
                <b>Registration</b>
                {registrationOpen ? "Open — per event" : "Opening soon"}
              </div>
            </div>
            <div className="hero-cta">
              <Link href="/events" className="btn btn-primary">
                {registrationOpen ? "Explore events & register" : "Explore events"} <span aria-hidden="true">→</span>
              </Link>
              <Link href="/schedule" className="btn">
                View schedule
              </Link>
              {brochureUrl ? (
                <a href={brochureUrl} download className="btn btn-ghost">
                  Brochure ↓
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="hero-art" data-phase={phase} data-radar={radarEvents.length > 0} aria-hidden={radarEvents.length > 0 ? undefined : true}>
          <motion.div style={{ y: artY }}>{radarEvents.length > 0 ? <EventRadar events={radarEvents} /> : <OrbitalDiagram />}</motion.div>
        </div>
      </div>
      <a href="#countdown" className="scroll-cue" aria-label="Scroll to explore">
        Scroll <i aria-hidden="true" />
      </a>
    </section>
  );
}
