import { getViewer } from "@/lib/data";
import { getOfficialFile } from "@/lib/data/docs";

const types: Record<string, string> = { svg: "image/svg+xml", png: "image/png", pdf: "application/pdf", ttf: "font/ttf", otf: "font/otf" };

/** Logos, sub-marcas y tipografías de la carpeta oficial de Drive. Solo entrega los que Branding muestra. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  if (!(await getViewer())) return new Response(null, { status: 404 });
  const { name } = await params;
  const body = await getOfficialFile(name).catch(() => undefined);
  if (!body) return new Response(null, { status: body === undefined ? 502 : 404 });
  const type = types[name.split(".").pop()!.toLowerCase()];
  return new Response(body, { headers: {
    "Content-Type": type, "Cache-Control": "private, max-age=300", "X-Content-Type-Options": "nosniff",
    // Un SVG puede traer programas: aquí no corren.
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    "Content-Disposition": `${type.startsWith("image/") ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`,
  } });
}
