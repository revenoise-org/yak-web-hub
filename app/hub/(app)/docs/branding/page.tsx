import type { Metadata } from "next";
import { CopyButton, LogoForm, RemoveLogo } from "@/components/hub/branding";
import { openPage } from "@/components/hub/open-page";
import { Button } from "@/components/ui/button";
import { getBranding } from "@/lib/data/docs";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("branding")).title });

const colors = { laguna: "#74B4B6", noche: "#3D2C5E", atardecer: "#F07D5E", arena: "#FEDDAA", agua: "#EEF6F7", espuma: "#FFFFFF" } as const;

export default async function BrandingPage() {
  const { denied, t: all } = await openPage("branding");
  if (denied) return denied;
  const t = all.branding, { logos, can } = await getBranding();
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-3xl">{all.pages.branding}</h1>
      <p className="mt-2 mb-4 text-lg text-muted-foreground">{t.intro}</p>
      <Button asChild><a href="https://brandbookyak.netlify.app/" target="_blank" rel="noopener noreferrer">{t.open}</a></Button>
      <h2 className="mt-10 mb-4 text-2xl">{t.colors}</h2>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3">
        {(Object.keys(colors) as (keyof typeof colors)[]).map((k) => (
          <li key={k}><div className="h-24 rounded-xl border" style={{ background: colors[k] }} />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2"><p><strong className="block">{t.names[k]}</strong>{colors[k]}</p><CopyButton value={colors[k]} t={t} /></div></li>
        ))}
      </ul>
      <h2 className="mt-10 mb-4 text-2xl">{t.type}</h2>
      <div className="grid gap-8 sm:grid-cols-2">
        <div><p className="font-heading text-4xl font-extrabold">{t.sample}</p><p className="mt-2"><strong>Outfit</strong>. {t.headings}</p></div>
        <div><p className="text-4xl">{t.sample}</p><p className="mt-2"><strong>DM Sans</strong>. {t.body}</p></div>
      </div>
      <h2 className="mt-10 mb-4 text-2xl">{t.logos}</h2>
      {!logos.length && <p className="text-muted-foreground">{t.noLogos}</p>}
      <ul className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        {logos.map((l) => (
          <li key={l.id}>
            {/* Fondo Laguna: se ven tanto los logos claros como los oscuros. */}
            <div className="flex h-36 items-center justify-center rounded-xl bg-laguna p-4">{l.file.type.startsWith("image/") ? <img src={`/files/${l.id}`} alt={l.name} className="max-h-full max-w-full object-contain" /> : <span className="font-heading text-2xl font-bold text-noche">PDF</span>}</div>
            <p className="mt-2 font-semibold break-words">{l.name}</p>
            <div className="mt-1 flex flex-wrap gap-2"><Button asChild variant="outline"><a href={`/files/${l.id}`} download={l.file.name}>{t.download}</a></Button>{can.delete && <RemoveLogo id={l.id} name={l.name} t={t} />}</div>
          </li>
        ))}
      </ul>
      {can.create && <LogoForm key={logos.length} t={t} />}
    </div>
  );
}
