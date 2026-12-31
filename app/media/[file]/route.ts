import { readMedia, videoUrl } from "@/lib/data/editor";

const types: Record<string, string> = { webp: "image/webp", mp4: "video/mp4", webm: "video/webm" };

/** Fotos y videos de la web. Entrega partes del video porque Safari lo exige. */
export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const direct = videoUrl(file);
  if (direct) return new Response(null, { status: 307, headers: { Location: direct, "Cache-Control": "public, max-age=3600" } });
  const data = await readMedia(file);
  if (!data) return new Response(null, { status: 404 });
  const headers: Record<string, string> = {
    "Content-Type": types[file.split(".")[1]], "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", "Accept-Ranges": "bytes",
  };
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, data.length - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), data.length - 1) : data.length - 1;
    if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${data.length}` } });
    return new Response(new Uint8Array(data.subarray(start, end + 1)), { status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${data.length}`, "Content-Length": String(end - start + 1) } });
  }
  return new Response(new Uint8Array(data), { headers: { ...headers, "Content-Length": String(data.length) } });
}
