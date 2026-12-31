import { brandLogos } from "./brandbook";

export interface OfficialLogo { file: string; name: readonly [string, string]; use?: readonly [string, string]; on: string; preview: string; files: { format: string; name: string; href: string }[] }

/** Un logo por nombre, con sus formatos. Los que conoce Branding van primero y con su explicación. */
export function groupLogos(names: string[], href: (name: string) => string): OfficialLogo[] {
  const groups = new Map<string, Record<string, string>>();
  for (const name of names) {
    const parts = /^(.+?)(?:_cmyk)?\.(svg|png|pdf)$/i.exec(name);
    if (parts) groups.set(parts[1], { ...groups.get(parts[1]), [parts[2].toUpperCase()]: name });
  }
  const known = brandLogos.map((x) => x.file as string), place = (x: string) => (known.includes(x) ? known.indexOf(x) : known.length);
  return [...groups].filter(([, g]) => g.SVG || g.PNG).sort(([a], [b]) => place(a) - place(b) || a.localeCompare(b)).map(([file, g]) => {
    const info = brandLogos.find((x) => x.file === file), words = file.replace(/^yak_/i, "").replace(/[_-]+/g, " ").trim() || file, title = words[0].toUpperCase() + words.slice(1);
    return {
      file, name: info?.name ?? [title, title], use: info?.use, on: info?.on ?? (/blanco|laguna/i.test(file) ? "bg-noche" : "bg-agua"), preview: href(g.SVG ?? g.PNG),
      files: ["SVG", "PNG", "PDF"].flatMap((format) => (g[format] ? [{ format, name: g[format], href: href(g[format]) }] : [])),
    };
  });
}
/** Los que vienen con el Hub, por si Drive no está conectado o no responde. */
export const builtInLogos = () => groupLogos(brandLogos.flatMap((x) => [`${x.file}.svg`, `${x.file}.png`, ...(x.print ? [`${x.file}_cmyk.pdf`] : [])]), (name) => `/brand/${name}`);
