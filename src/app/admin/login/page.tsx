import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentActor } from "@/auth/guard";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Organiser sign in", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getCurrentActor()) redirect("/admin");
  return (
    <main id="main" tabIndex={-1} className="min-h-screen grid place-items-center p-5 relative overflow-hidden">
      <span aria-hidden="true" className="absolute -right-24 -top-24 w-[420px] h-[420px] rounded-full" style={{ background: "var(--accent)", opacity: 0.9 }} />
      <span aria-hidden="true" className="absolute left-[6%] bottom-[8%] w-32 h-32" style={{ border: "3px solid var(--fg)", transform: "rotate(12deg)" }} />
      <div className="relative w-full max-w-md panel p-8 md:p-10 grid gap-6" style={{ background: "var(--bg)" }}>
        <div className="grid gap-3">
          <span className="eyebrow">Organisers only</span>
          <h1 className="h2">Dashboard sign in</h1>
          <p className="muted text-sm">Only email addresses authorised by the Main Administrator can sign in. There is no public registration.</p>
        </div>
        <LoginForm />
        <p className="help">Development build: sign-in uses a shared dev password and is not production-secure.</p>
        <Link href="/" className="u-link text-sm w-fit">← Back to website</Link>
      </div>
    </main>
  );
}
