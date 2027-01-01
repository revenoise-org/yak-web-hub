import "server-only";
import type { SiteCheck } from "@/lib/data/types";

/** Google PageSpeed Insights: revisa una página pública y la califica. Solo se le manda la dirección. */
const API = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";
export type AuditProblem = "no_key" | "local" | "bad_key" | "busy" | "failed";
export class AuditError extends Error { constructor(readonly reason: AuditProblem) { super(reason); } }
type Raw = { lighthouseResult?: { categories?: Record<string, { score?: number | null }>; audits?: Record<string, { score?: number | null; numericValue?: number }> } };

/** `null`: Google no pudo calificar la página. Nunca se guarda un cero inventado. */
export function readAudit(raw: unknown): Pick<SiteCheck, "scores" | "vitals" | "hidden"> | null {
  const { categories, audits } = (raw as Raw | null)?.lighthouseResult ?? {};
  const score = (k: string) => { const v = categories?.[k]?.score; return typeof v === "number" ? Math.round(v * 100) : null; };
  const value = (k: string) => { const v = audits?.[k]?.numericValue; return typeof v === "number" ? v : null; };
  const [performance, accessibility, seo, practices, lcp, tbt, cls] = [score("performance"), score("accessibility"), score("seo"), score("best-practices"), value("largest-contentful-paint"), value("total-blocking-time"), value("cumulative-layout-shift")];
  if (performance === null || accessibility === null || seo === null || practices === null || lcp === null || tbt === null || cls === null) return null;
  return { scores: { performance, accessibility, seo, practices }, vitals: { lcp: Math.round(lcp), tbt: Math.round(tbt), cls: Math.round(cls * 1000) / 1000 }, hidden: audits?.["is-crawlable"]?.score === 0 };
}

export async function auditPage(url: string, device: SiteCheck["device"], key: string) {
  const query = new URLSearchParams({ url, strategy: device });
  for (const c of ["performance", "accessibility", "seo", "best-practices"]) query.append("category", c);
  // La llave va en el encabezado, nunca en la dirección, para que no quede en registros.
  const res = await fetch(`${API}?${query}`, { headers: { "x-goog-api-key": key }, signal: AbortSignal.timeout(100_000), cache: "no-store" }).catch(() => { throw new AuditError("failed"); });
  if (!res.ok) throw new AuditError(res.status === 429 ? "busy" : [400, 401, 403].includes(res.status) ? "bad_key" : "failed");
  const read = readAudit(await res.json().catch(() => null));
  if (!read) throw new AuditError("failed");
  return read;
}
