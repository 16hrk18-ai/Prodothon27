"use client";

import { useCallback, useEffect, useState } from "react";

export const THEMES = [
  { id: "porcelain", label: "Porcelain Light", note: "Editorial light" },
  { id: "graphite", label: "Toxic Graphite", note: "Futuristic dark" },
  { id: "flame", label: "Infrared Flame", note: "Warm, energetic dark" },
] as const;
export type Theme = (typeof THEMES)[number]["id"];

/** Inline script (runs before first paint): applies the saved theme (default graphite), migrates v0.2 values (light/dark), marks JS availability. */
export const THEME_INIT_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');var t='graphite';try{var s=localStorage.getItem('prodothon-theme');if(s==='light')s='porcelain';if(s==='dark')s='graphite';if(s==='porcelain'||s==='graphite'||s==='flame'){t=s;}}catch(e){}d.setAttribute('data-theme',t);})();`;

function currentTheme(): Theme {
  const t = document.documentElement.getAttribute("data-theme");
  return t === "porcelain" || t === "flame" ? t : "graphite";
}

/** Three-way theme switcher (accessible radiogroup). Name kept as ThemeToggle for existing imports. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => setTheme(currentTheme()), []);

  const choose = useCallback((next: Theme) => {
    const root = document.documentElement;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("theme-anim");
      window.setTimeout(() => root.classList.remove("theme-anim"), 450);
    }
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("prodothon-theme", next);
    } catch {
      /* storage unavailable: theme still applies for this visit */
    }
    setTheme(next);
  }, []);

  return (
    <div role="radiogroup" aria-label="Colour theme" className={`theme-switch ${className}`}>
      {THEMES.map((t) => (
        <button
          key={t.id}
          type="button"
          role="radio"
          aria-checked={theme === t.id}
          aria-label={t.label}
          title={`${t.label} — ${t.note}`}
          onClick={() => choose(t.id)}
        >
          <span className="theme-dot" data-t={t.id} />
        </button>
      ))}
    </div>
  );
}
