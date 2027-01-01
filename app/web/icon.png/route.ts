import sharp from "sharp";
import { readMedia } from "@/lib/data/editor";
import { getSiteIcon } from "@/lib/data/web";

export const dynamic = "force-static";

/** Ícono de la pestaña, en PNG: no todos los navegadores aceptan WebP aquí. */
export async function GET() {
  const icon = await getSiteIcon(), data = icon && (await readMedia(icon.url.split("/").pop()!));
  if (!data) return new Response(null, { status: 404 });
  const png = await sharp(data).resize(180, 180, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "X-Content-Type-Options": "nosniff" } });
}
