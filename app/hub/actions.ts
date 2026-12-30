"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getViewer, LANG_COOKIE, listDemoUsers, saveFavorite, recordSignIn, saveBoard, savePreference, SESSION_COOKIE } from "@/lib/data";

const cookieOptions = { httpOnly: true, sameSite: "lax", path: "/" } as const;

async function startSession(userId: unknown) {
  const user = (await listDemoUsers()).find((u) => u.id === userId);
  if (!user) throw new Error("Persona no válida");
  (await cookies()).set(SESSION_COOKIE, user.id, cookieOptions);
  await recordSignIn(user.id);
}

export async function signIn(form: FormData) {
  await startSession(form.get("userId"));
  redirect("/");
}

/** Cambia de persona sin salir de la pantalla, para comparar niveles. */
export async function switchUser(userId: string) {
  await startSession(userId);
  refresh();
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}

export async function setLang(lang: string) {
  if (lang !== "es" && lang !== "en") return;
  (await cookies()).set(LANG_COOKIE, lang, { ...cookieOptions, maxAge: 60 * 60 * 24 * 365 });
  if (await getViewer()) await savePreference({ lang });
  refresh();
}

export async function setTheme(theme: string) {
  if (theme !== "light" && theme !== "dark") return;
  await savePreference({ theme });
  refresh();
}

export async function toggleFavorite(id: string, on: boolean) {
  await saveFavorite(String(id), on === true);
  refresh();
}

/** Acomodo del tablero. No recarga la pantalla: ya se ve como quedó. */
export async function saveBoardAction(id: string, items: unknown) {
  await saveBoard(String(id), items);
}
