"use server";

import { refresh } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getViewer, LANG_COOKIE, listDemoUsers, saveFavorite, recordSignIn, saveBoard, savePreference, SESSION_COOKIE } from "@/lib/data";
import { mayEnter } from "@/lib/data/session";
import { createLimiter } from "@/lib/rate-limit";
import { usesBase } from "@/lib/supabase/env";
import { personClient } from "@/lib/supabase/server";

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

const allowLink = createLimiter(5, 10 * 60_000);
/** La dirección a la que regresan Google y el correo. Supabase solo acepta las que están en su lista. */
async function callbackUrl() {
  const h = await headers(), host = h.get("host") ?? "";
  return `${process.env.VERCEL ? "https" : "http"}://${host}/auth/callback`;
}
export type LinkState = { status: "idle" | "sent" | "invalid" | "busy"; email?: string };
/** Responde lo mismo tenga o no acceso ese correo. */
export async function requestLink(_: LinkState, form: FormData): Promise<LinkState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: "invalid", email };
  if (!usesBase()) return { status: "idle" };
  if (!allowLink((await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local") || !allowLink(email)) return { status: "busy", email };
  if (await mayEnter(email)) {
    const { error } = await (await personClient()).auth.signInWithOtp({ email, options: { emailRedirectTo: await callbackUrl() } });
    if (error) console.error("No se pudo mandar el enlace de entrada", error.code ?? error.message);
  }
  return { status: "sent", email };
}
export async function signInWithGoogle() {
  if (!usesBase()) redirect("/login");
  const { data, error } = await (await personClient()).auth.signInWithOAuth({ provider: "google", options: { redirectTo: await callbackUrl(), queryParams: { prompt: "select_account" } } });
  redirect(error || !data.url ? "/login?error=link" : data.url);
}

export async function signOut() {
  if (usesBase()) await (await personClient()).auth.signOut({ scope: "local" });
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
