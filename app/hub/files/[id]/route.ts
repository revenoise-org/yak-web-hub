import { getViewer } from "@/lib/data";
import { getAttachment } from "@/lib/data/hub-web";
import { can } from "@/lib/permissions/check";

/** Adjuntos de solicitudes: privados. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await getViewer();
  if (!viewer || !can(viewer, "requests", "view")) return new Response(null, { status: 404 });
  const file = await getAttachment((await params).id);
  if (!file) return new Response(null, { status: 404 });
  const { info, data } = file;
  return new Response(new Uint8Array(data), { headers: {
    "Content-Type": info.type, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "sandbox",
    "Content-Disposition": `${info.type.startsWith("image/") ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(info.name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`,
  } });
}
