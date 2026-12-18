import { getServices } from "@/services";
import { authed } from "@/auth/guard";
import { isMainAdmin } from "@/domain/permissions";
import { ALLOWED_UPLOADS, MAX_UPLOAD_BYTES } from "@/adapters/dev/devStorage";
import { ForbiddenError, ValidationError } from "@/domain/types";

export const dynamic = "force-dynamic";

/**
 * Upload an image/PDF. Any dashboard user with at least one grant may upload;
 * the file is only attached to public content after Main Admin approval, so an
 * upload by itself never changes the website.
 */
export const POST = authed(async (req, actor) => {
  if (!isMainAdmin(actor) && actor.grants.length === 0) throw new ForbiddenError();
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) throw new ValidationError("No file received.");
  if (!ALLOWED_UPLOADS[file.type]) throw new ValidationError("Only PNG, JPG, WebP, GIF, SVG or PDF files are allowed.");
  if (file.size > MAX_UPLOAD_BYTES) throw new ValidationError("File is too large (max 5 MB).");
  const data = new Uint8Array(await file.arrayBuffer());
  const { url } = await getServices().storage.save({ name: file.name, type: file.type, data });
  return { url };
});
