import { client } from "@/client";
import { brandLogos, subBrands } from "@/client/brandbook";

const PREFIX = new RegExp(`^${client.filePrefix}_`, "i"), AREA = new RegExp(`^${client.filePrefix}_submarca_([^_]+)_(.+)\\.(svg|png)$`, "i");

type Href = (name: string) => string;
export interface OfficialLogo { file: string; name: readonly [string, string]; use?: readonly [string, string]; on: string; preview: string; files: { format: string; name: string; href: string }[] }

/** Un logo por nombre, con sus formatos. Los que conoce Branding van primero y con su explicación. */
export function groupLogos(names: string[], href: Href): OfficialLogo[] {
  const groups = new Map<string, Record<string, string>>();
  for (const name of names) {
    const parts = /^(.+?)(?:_cmyk)?\.(svg|png|pdf)$/i.exec(name);
    if (parts) groups.set(parts[1], { ...groups.get(parts[1]), [parts[2].toUpperCase()]: name });
  }
  const known = brandLogos.map((x) => x.file as string), place = (x: string) => (known.includes(x) ? known.indexOf(x) : known.length);
  return [...groups].filter(([, g]) => g.SVG || g.PNG).sort(([a], [b]) => place(a) - place(b) || a.localeCompare(b)).map(([file, g]) => {
    const info = brandLogos.find((x) => x.file === file), words = file.replace(PREFIX, "").replace(/[_-]+/g, " ").trim() || file, title = words[0].toUpperCase() + words.slice(1);
    return {
      file, name: info?.name ?? [title, title], use: info?.use, on: info?.on ?? (/blanco|laguna/i.test(file) ? "bg-noche" : "bg-agua"), preview: href(g.SVG ?? g.PNG),
      files: ["SVG", "PNG", "PDF"].flatMap((format) => (g[format] ? [{ format, name: g[format], href: href(g[format]) }] : [])),
    };
  });
}
/** Los que vienen con el Hub, por si Drive no está conectado o no responde. */
export const builtInLogos = () => groupLogos(brandLogos.flatMap((x) => [`${x.file}.svg`, `${x.file}.png`, ...(x.print ? [`${x.file}_cmyk.pdf`] : [])]), (name) => `/brand/${name}`);

const VARIANTS = ["logo_noche", "logo_blanco", "icono", "linea_noche", "linea_blanco"] as const;
export type Variant = (typeof VARIANTS)[number];
export interface SubBrand { id: string; name: string; use?: readonly [string, string]; preview: string; variants: { id: Variant; files: { format: string; name: string; href: string }[] }[] }
/** Una sub-marca por área, desde `<prefijo>_submarca_<área>_<versión>`. Una nueva aparece sola; sin ícono no se muestra. */
export function groupSubBrands(names: string[], href: Href): SubBrand[] {
  const groups = new Map<string, Map<Variant, Record<string, string>>>();
  for (const name of names) {
    const parts = AREA.exec(name), variant = VARIANTS.find((v) => v === parts?.[2].toLowerCase());
    if (!parts || !variant) continue;
    const id = parts[1].toLowerCase(), group = groups.get(id) ?? new Map<Variant, Record<string, string>>();
    groups.set(id, group.set(variant, { ...group.get(variant), [parts[3].toUpperCase()]: name }));
  }
  const place = (id: string) => { const i = subBrands.findIndex((x) => x.id === id); return i < 0 ? subBrands.length : i; };
  return [...groups].sort(([a], [b]) => place(a) - place(b) || a.localeCompare(b)).flatMap(([id, g]) => {
    const icon = g.get("icono");
    if (!icon) return [];
    return [{
      id, name: `${client.areaPrefix} ${id}`, use: subBrands.find((x) => x.id === id)?.use, preview: href(icon.SVG ?? icon.PNG),
      variants: VARIANTS.flatMap((v) => { const f = g.get(v); return f ? [{ id: v, files: ["SVG", "PNG"].flatMap((format) => (f[format] ? [{ format, name: f[format], href: href(f[format]) }] : [])) }] : []; }),
    }];
  });
}
export const builtInSubBrands = () => groupSubBrands(subBrands.flatMap((x) => VARIANTS.map((v) => `${client.filePrefix}_submarca_${x.id}_${v}.svg`)), (name) => `/brand/submarcas/${name}`);
