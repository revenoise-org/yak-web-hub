import "server-only";
import { resolveTxt } from "node:dns/promises";
import { connect } from "node:tls";
import { baseState, certificateLight, lockState, mailState, oldSiteState, type SecurityLight } from "@/lib/hub/security-checks";
import type { KpiState } from "@/lib/hub/tech-kpis";

/** Revisiones desde fuera, como las vería cualquiera. Si algo no contesta dice "Sin revisar": nunca se adivina. */
const WAIT = 5000;
const visit = (url: string, headers: Record<string, string> = {}) => fetch(url, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(WAIT), headers });
const quiet = (work: Promise<KpiState>) => work.catch((): KpiState => "none");

const locks = (url: string, kind: "web" | "hub") => quiet(visit(url).then((r) => lockState(r.headers, kind, url.startsWith("https:"))));
const oldSite = (site: string) => quiet(visit(`${site}/wp-login.php`).then((r) => oldSiteState(r.status)));
const base = (b: { url: string; publishable: string }) => (!b.url ? Promise.resolve<KpiState>("none") : quiet(visit(`${b.url}/rest/v1/people?select=id&limit=1`, { apikey: b.publishable }).then(async (r) => baseState(r.status, await r.json().catch(() => null)))));
const mail = (domain: string) => resolveTxt(`_dmarc.${domain}`).then((r) => mailState(r.map((x) => x.join("")))).catch((e: { code?: string }) => mailState(e.code === "ENOTFOUND" || e.code === "ENODATA" ? [] : null));
const certificate = (host: string) => new Promise<string | null>((done) => {
  const socket = connect({ host, port: 443, servername: host }, () => { const to = socket.getPeerCertificate().valid_to; socket.destroy(); done(to ?? null); });
  socket.setTimeout(WAIT, () => { socket.destroy(); done(null); });
  socket.on("error", () => done(null));
});

export interface Places { web: string; hub: string; site: string; base: { url: string; publishable: string } }
export async function readSecurity({ web, hub, site, base: b }: Places): Promise<SecurityLight[]> {
  const host = new URL(site).hostname;
  const [w, h, o, p, m, c] = await Promise.all([locks(web, "web"), locks(hub, "hub"), oldSite(site), base(b), mail(host.replace(/^www\./, "")), certificate(host)]);
  return [{ id: "web", state: w }, { id: "hub", state: h }, { id: "base", state: p }, { id: "old", state: o }, { id: "mail", state: m }, { id: "certificate", ...certificateLight(c, Date.now()) }];
}
