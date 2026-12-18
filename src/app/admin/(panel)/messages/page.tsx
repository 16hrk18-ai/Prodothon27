import { notFound } from "next/navigation";
import { requireActorPage } from "@/auth/guard";
import { isMainAdmin } from "@/domain/permissions";
import { MessagesClient } from "@/components/admin/MessagesClient";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const actor = await requireActorPage();
  if (!isMainAdmin(actor)) notFound();
  return <MessagesClient />;
}
