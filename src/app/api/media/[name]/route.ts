import { getServices } from "@/services";

export const dynamic = "force-dynamic";

/** Dev adapter media server. Production adapters should serve from their own storage/CDN. */
export async function GET(_req: Request, { params }: { params: { name: string } }) {
  const file = await getServices().storage.read(params.name);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(file.data as unknown as BodyInit, {
    headers: {
      "content-type": file.type,
      "cache-control": "public, max-age=3600",
      "x-content-type-options": "nosniff",
      // Uploaded SVGs must never run scripts if opened directly.
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
