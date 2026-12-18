import { notFound } from "next/navigation";
import { requireActorPage } from "@/auth/guard";
import { canAccessModule } from "@/domain/permissions";
import { getResource } from "@/domain/resources";
import { ResourceManager } from "@/components/admin/ResourceManager";

export const dynamic = "force-dynamic";

export default async function ModulePage({ params }: { params: { resource: string } }) {
  const actor = await requireActorPage();
  const def = getResource(params.resource);
  if (!def || !canAccessModule(actor, def.key)) notFound();
  return <ResourceManager resourceKey={def.key} />;
}
