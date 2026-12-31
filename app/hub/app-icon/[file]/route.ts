import { readAppIcon } from "@/lib/data/appearance";

/** Favicon del Hub. Se ve también sin entrar. */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const data = await readAppIcon((await params).file);
  if (!data) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(data), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff" } });
}
