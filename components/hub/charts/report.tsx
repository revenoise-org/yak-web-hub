import type { HubStrings } from "@/lib/i18n/hub";

export function SampleTag({ show, t }: { show: boolean; t: HubStrings }) {
  return show ? <p className="rounded-full bg-arena px-3 py-0.5 text-xs font-medium text-noche">{t.sampleData}</p> : null;
}
export function PageHead({ sample, t, children }: { sample: boolean; t: HubStrings; children?: React.ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div className="min-w-0">{children}</div><SampleTag show={sample} t={t} /></div>;
}
