import type { FlyerPlan } from "./build";
import type { FlyerSettings } from "./settings";
import type { SongChoice } from "./songs";

/** Súbelo cuando cambie el diseño, para que los de Drive se marquen por actualizar. */
const DESIGN = 2;
/** Huella de todo lo que se ve y se oye en un flyer. Si cambia la agenda, la foto, el pie o la canción, cambia. */
export async function flyerPrint({ flyer }: FlyerPlan, { link, linkText, note, call, lang, qr, qrImage }: FlyerSettings, song?: SongChoice): Promise<string> {
  const all = JSON.stringify([DESIGN, flyer, link, linkText, note, call, lang, qr, qr === "own" && qrImage, song && [song.id, song.startAt]]);
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(all)))].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
}
