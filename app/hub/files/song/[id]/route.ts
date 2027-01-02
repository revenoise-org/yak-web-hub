import { getViewer } from "@/lib/data";
import { openSong } from "@/lib/data/songs";

/** Canciones de los flyers, solo para quien ve la semana. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getViewer())) return new Response(null, { status: 404 });
  const song = await openSong((await params).id), common = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
  if (song?.url) return new Response(null, { status: 307, headers: { Location: song.url, ...common } });
  if (!song?.data) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(song.data), { headers: { "Content-Type": song.info.type, "Content-Security-Policy": "sandbox", "Content-Disposition": "inline", ...common } });
}
