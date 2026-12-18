import { notFound } from "next/navigation";
import { requireActorPage } from "@/auth/guard";
import { canAccessModule } from "@/domain/permissions";
import { MediaManager } from "@/components/admin/MediaManager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Images" };

/** Visual manager for gallery images and event / workshop banners and logos. Uses the same approval workflow as every other module. */
export default async function MediaPage() {
  const actor = await requireActorPage();
  const canGallery = canAccessModule(actor, "gallery");
  const canEvents = canAccessModule(actor, "events");
  const canWorkshops = canAccessModule(actor, "workshops");
  if (!canGallery && !canEvents && !canWorkshops) notFound();
  return <MediaManager canGallery={canGallery} canEvents={canEvents} canWorkshops={canWorkshops} />;
}
