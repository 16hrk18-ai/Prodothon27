"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/design-system/ThemeProvider";
import { BrandMark } from "@/design-system/BrandMark";
import { api } from "@/lib/adminClient";

export interface AdminNavItem {
  href: string;
  label: string;
  group: string;
  count?: number;
}

export function AdminShell({
  nav,
  user,
  children,
}: {
  nav: AdminNavItem[];
  user: { name: string; email: string; role: "main_admin" | "coordinator" };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const groups = Array.from(new Set(nav.map((n) => n.group)));

  async function logout() {
    try {
      await api("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <div className="adm">
      <aside className="adm-side" data-open={open} aria-label="Dashboard navigation">
        <div className="flex items-center justify-between px-2 pb-3">
          <Link href="/admin" className="brand-mark" onClick={() => setOpen(false)}>
            <BrandMark size={28} />
            <span>Prodothon</span>
          </Link>
          <span className="lg:hidden">
            <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Close navigation">
              ×
            </button>
          </span>
        </div>
        <nav aria-label="Dashboard">
          {groups.map((g) => (
            <div key={g}>
              <p className="adm-group">{g}</p>
              {nav
                .filter((n) => n.group === g)
                .map((n) => (
                  <Link key={n.href} href={n.href} className="adm-nav" aria-current={isActive(n.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                    <span>{n.label}</span>
                    {n.count ? <span className="count" aria-label={`${n.count} pending`}>{n.count}</span> : null}
                  </Link>
                ))}
            </div>
          ))}
        </nav>
        <div className="mt-auto pt-6 px-2 grid gap-2 text-sm">
          <Link href="/" className="adm-nav" target="_blank" rel="noopener noreferrer">View website ↗</Link>
          <p className="opacity-80 break-all">{user.name}<br /><span className="opacity-70">{user.email}</span></p>
          <p className="adm-group" style={{ margin: 0 }}>{user.role === "main_admin" ? "Main Administrator" : "Coordinator"}</p>
          <button type="button" className="btn btn-sm" onClick={logout}>Sign out</button>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="adm-banner" role="note">
          Development backend: sign-in and storage here are for testing only and are <strong>not production-secure</strong>.
        </div>
        <div className="flex items-center justify-between gap-3 px-5 md:px-10 pt-4 lg:justify-end">
          <span className="lg:hidden">
            <button type="button" className="icon-btn" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}>
              ☰
            </button>
          </span>
          <ThemeToggle />
        </div>
        <main id="main" tabIndex={-1} className="adm-main">
          {children}
        </main>
      </div>
    </div>
  );
}
