"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { BrandMark } from "@/design-system/BrandMark";
import { ThemeToggle } from "@/design-system/ThemeProvider";
import { ALL_NAV, MORE_NAV, PRIMARY_NAV } from "@/config/site";

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

function Wordmark() {
  return (
    <Link href="/" className="brand-mark" aria-label="Prodothon 2027 — home">
      <BrandMark size={32} />
      <span>
        Prodothon <span style={{ color: "var(--accent-text)" }}>’27</span>
      </span>
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);

  // Close menus on navigation.
  useEffect(() => {
    setMoreOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  // Close "More" on outside click / Escape.
  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMoreOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  // Mobile menu: lock scroll, Escape closes, move focus in/out.
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      openBtnRef.current?.focus();
    };
  }, [menuOpen]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const moreActive = MORE_NAV.some((n) => isActive(pathname, n.href));

  return (
    <>
      <header className="site-header">
        <div className="wrap">
          <Wordmark />
          <nav className="nav-desktop" aria-label="Main">
            {PRIMARY_NAV.map((n) => (
              <Link key={n.href} href={n.href} className="nav-link" aria-current={isActive(pathname, n.href) ? "page" : undefined}>
                {n.label}
                {isActive(pathname, n.href) ? <motion.span layoutId="nav-ind" className="nav-ind" transition={{ type: "spring", stiffness: 500, damping: 40 }} /> : null}
              </Link>
            ))}
            <div ref={moreRef} style={{ position: "relative" }}>
              <button
                type="button"
                className="nav-link"
                aria-expanded={moreOpen}
                aria-haspopup="true"
                aria-controls="more-menu"
                aria-current={moreActive ? "page" : undefined}
                onClick={() => setMoreOpen((v) => !v)}
              >
                More <span aria-hidden="true">{moreOpen ? "−" : "+"}</span>
                {moreActive ? <motion.span layoutId="nav-ind" className="nav-ind" transition={{ type: "spring", stiffness: 500, damping: 40 }} /> : null}
              </button>
              {moreOpen ? (
                <div id="more-menu" className="more-menu">
                  {MORE_NAV.map((n) => (
                    <Link key={n.href} href={n.href} aria-current={isActive(pathname, n.href) ? "page" : undefined}>
                      {n.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <span className="hidden sm:block">
              <Link href="/events" className="btn btn-primary btn-sm">
                Register
              </Link>
            </span>
            <button
              ref={openBtnRef}
              type="button"
              className="icon-btn nav-mobile-btn"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <path d="M3 7h18M3 12h18M3 17h12" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        className="mobile-menu"
        data-open={menuOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        // `inert` keeps the closed menu out of the tab order / accessibility tree.
        {...(!menuOpen ? ({ inert: "" } as Record<string, string>) : {})}
      >
        <div className="mm-top">
          <span className="eyebrow">Menu</span>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button ref={closeRef} type="button" className="icon-btn" aria-label="Close menu" onClick={closeMenu}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <path d="M5 5l14 14M19 5 5 19" />
              </svg>
            </button>
          </div>
        </div>
        <nav aria-label="Mobile">
          {ALL_NAV.map((n, i) => (
            <Link
              key={n.href}
              href={n.href}
              className="mm-link"
              style={{ ["--i" as string]: i }}
              aria-current={isActive(pathname, n.href) ? "page" : undefined}
              onClick={closeMenu}
            >
              <span>{n.label}</span>
              <small aria-hidden="true">{String(i + 1).padStart(2, "0")}</small>
            </Link>
          ))}
        </nav>
        <Link href="/events" className="btn btn-primary mt-8" onClick={closeMenu}>
          Register for events →
        </Link>
      </div>
    </>
  );
}
