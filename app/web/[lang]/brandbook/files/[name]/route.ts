import { getPublicBrandFile } from "@/lib/data/docs";
import { brandFileResponse } from "@/lib/hub/brand-response";

/** Archivos de la marca para externos, sin entrar al Hub. Se guardan unos minutos para no consultar a Drive en cada descarga. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  return brandFileResponse(name, await getPublicBrandFile(name).catch(() => undefined), "public, max-age=300, s-maxage=300, stale-while-revalidate=86400");
}
