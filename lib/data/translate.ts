import "server-only";
import { translateTexts, type ClaudeProblem } from "@/lib/integrations/claude";
import { cleanRequest, cleanTranslations, type Translated } from "@/lib/web/translate";
import { authorize, type Viewer } from "./index";
import { claudeKeyOf } from "./keys";

/** Traducir la web con IA: solo Super admin, con su propia llave. No guarda nada: regresa las traducciones para revisarlas. */
export type TranslateResult = { ok: true; done: Translated[] } | { ok: false; reason: ClaudeProblem };
export const canTranslate = (viewer: Viewer) => viewer.user.levelId === "super_admin";

export async function translateWeb(input: unknown): Promise<TranslateResult> {
  const viewer = await authorize("web_editor", "edit");
  if (!canTranslate(viewer)) throw new Error("Sin permiso para traducir con IA");
  const texts = cleanRequest(input);
  if (!texts) return { ok: false, reason: "failed" };
  const key = await claudeKeyOf(viewer.user.id);
  if (!key) return { ok: false, reason: "no_key" };
  // Identificadores cortos: las rutas largas solo gastan y se prestan a errores.
  const short = texts.map((t, i) => ({ ...t, id: `t${i + 1}` }));
  const made = await translateTexts(key, short);
  if (!made.ok) return made;
  const done = cleanTranslations(made.texts, short).map((d) => ({ ...d, id: texts[short.findIndex((s) => s.id === d.id)].id }));
  return done.length ? { ok: true, done } : { ok: false, reason: "failed" };
}
