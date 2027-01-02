import { getViewer } from "@/lib/data";
import { openSong } from "@/lib/data/songs";

/** Canciones de los flyers y sus comprobantes (`?proof=1`): cada uno con su permiso. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getViewer())) return new Response(null, { status: 404 });
  const proof = new URL(request.url).searchParams.has("proof"), song = await openSong((await params).id, proof), common = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
  if (song?.url) return new Response(null, { status: 307, headers: { Location: song.url, ...common } });
  if (!song?.data) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(song.data), { headers: { "Content-Type": song.info.type, "Content-Security-Policy": "sandbox", "Content-Disposition": proof ? `attachment; filename*=UTF-8''${encodeURIComponent(song.info.name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}` : "inline", ...common } });
}
