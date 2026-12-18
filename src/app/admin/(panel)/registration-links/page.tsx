import { notFound } from "next/navigation";
import { requireActorPage } from "@/auth/guard";
import { canAccessModule } from "@/domain/permissions";
import { RegistrationLinksClient } from "@/components/admin/RegistrationLinksClient";

export const dynamic = "force-dynamic";

export default async function RegistrationLinksPage() {
  const actor = await requireActorPage();
  if (!canAccessModule(actor, "events") && !canAccessModule(actor, "workshops")) notFound();
  return <RegistrationLinksClient />;
}
