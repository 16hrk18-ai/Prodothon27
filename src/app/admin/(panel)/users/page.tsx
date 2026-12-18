import { notFound } from "next/navigation";
import { requireActorPage } from "@/auth/guard";
import { canManageUsers } from "@/domain/permissions";
import { UsersClient } from "@/components/admin/UsersClient";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const actor = await requireActorPage();
  if (!canManageUsers(actor)) notFound();
  return <UsersClient mode="users" />;
}
