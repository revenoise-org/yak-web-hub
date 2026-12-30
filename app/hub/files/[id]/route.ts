import { getViewer } from "@/lib/data";
import { getFile } from "@/lib/data/docs";

/** Adjuntos de solicitudes y logos: cada uno con su permiso. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getViewer())) return new Response(null, { status: 404 });
  const file = await getFile((await params).id);
  if (!file) return new Response(null, { status: 404 });
  const { info, data } = file;
  return new Response(new Uint8Array(data), { headers: {
    "Content-Type": info.type, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "sandbox",
    "Content-Disposition": `${info.type.startsWith("image/") ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(info.name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`,
  } });
}
