import { Header } from "@/components/public/Header";
import { Footer } from "@/components/public/Footer";
import { Ticker } from "@/components/public/Ticker";
import { getBrochure, getSettings, listActiveAnnouncements } from "@/domain/content";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, announcements, brochure] = await Promise.all([getSettings(), listActiveAnnouncements(), getBrochure()]);
  return (
    <>
      <Header />
      <Ticker items={announcements} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer settings={settings} brochure={brochure} />
    </>
  );
}
