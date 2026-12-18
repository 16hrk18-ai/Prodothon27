import { requireActorPage } from "@/auth/guard";
import { isMainAdmin } from "@/domain/permissions";
import { ApprovalsClient } from "@/components/admin/ApprovalsClient";

export const dynamic = "force-dynamic";

export default async function ApprovalsPage() {
  const actor = await requireActorPage();
  return <ApprovalsClient isAdmin={isMainAdmin(actor)} meId={actor.id} />;
}
