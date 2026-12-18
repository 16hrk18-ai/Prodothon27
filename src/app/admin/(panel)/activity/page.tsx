import { notFound } from "next/navigation";
import { requireActorPage } from "@/auth/guard";
import { canViewActivity } from "@/domain/permissions";
import { ActivityClient } from "@/components/admin/ActivityClient";

export const dynamic = "force-dynamic";

export default async function ActivityPage() {
  const actor = await requireActorPage();
  if (!canViewActivity(actor)) notFound();
  return <ActivityClient />;
}
