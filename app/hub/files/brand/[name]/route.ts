import { getViewer } from "@/lib/data";
import { getOfficialFile } from "@/lib/data/docs";
import { brandFileResponse } from "@/lib/hub/brand-response";

/** Logos, sub-marcas y tipografías de la carpeta oficial de Drive. Solo entrega los que Branding muestra. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  if (!(await getViewer())) return new Response(null, { status: 404 });
  const { name } = await params;
  return brandFileResponse(name, await getOfficialFile(name).catch(() => undefined), "private, max-age=300");
}
