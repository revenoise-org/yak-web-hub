import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { BOARDS, cleanBoard } from "@/lib/hub/charts";
import { visiblePages } from "@/lib/hub/pages";
import { can } from "@/lib/permissions/check";
import type { Action, PermissionHolder, Section } from "@/lib/permissions/types";
import { isLocalHost } from "@/lib/routing";
import { usesBase } from "@/lib/supabase/env";
import { audit } from "./audit";
import { getAppearance } from "./look";
import { accountId } from "./session";
import { store, systemStore } from "./store";
import type { HubLang, Preference, User } from "./types";

/** Única puerta a los datos. Toda función que entrega o guarda algo revisa aquí los permisos. */
export const SESSION_COOKIE = "yak_demo_user";
export const LANG_COOKIE = "yak_hub_lang";

export interface Viewer extends PermissionHolder {
  user: User;
  preference: Preference;
}

/** El acceso simulado no es seguridad: solo existe en esta computadora y sin la base conectada. */
export async function demoAccessAllowed(): Promise<boolean> {
  return !usesBase() && !process.env.VERCEL && isLocalHost((await headers()).get("host"));
}

export async function getCookieLang(): Promise<HubLang> {
  return (await cookies()).get(LANG_COOKIE)?.value === "en" ? "en" : "es";
}

export const getViewer = cache(async (): Promise<Viewer | null> => {
  const jar = await cookies(), account = await accountId();
  const demo = (await demoAccessAllowed()) ? jar.get(SESSION_COOKIE)?.value : undefined;
  if (!account && !demo) return null;
  const [users, levels, preferences, { modulesOff: off }] = await Promise.all([store.read("users"), store.read("levels"), store.read("preferences"), getAppearance()]);
  const user = users.find((u) => (account ? u.authId === account : u.id === demo) && u.active);
  const level = user && levels.find((l) => l.id === user.levelId);
  if (!user || !level) return null;
  const preference = preferences.find((p) => p.userId === user.id) ?? { userId: user.id, lang: await getCookieLang(), theme: "light" };
  return { user, level, overrides: user.overrides, preference, off };
});

export async function requireViewer(): Promise<Viewer> {
  return (await getViewer()) ?? redirect("/login");
}

/** Para acciones y archivos: quien no tiene permiso no pasa, aunque llegue por enlace directo. */
export async function authorize(section: Section, action: Action): Promise<Viewer> {
  const viewer = await requireViewer();
  if (!can(viewer, section, action)) {
    await audit(viewer.user.id, "denied", section);
    throw new Error(`Sin permiso: ${section}/${action}`);
  }
  return viewer;
}

export async function listDemoUsers(): Promise<User[]> {
  if (!(await demoAccessAllowed())) return [];
  return (await systemStore.read("users")).filter((u) => u.active);
}

export async function savePreference(change: Partial<Pick<Preference, "lang" | "theme" | "favorites" | "boards">>): Promise<void> {
  const { preference } = await requireViewer();
  await store.update("preferences", (rows) => {
    const current = rows.find((p) => p.userId === preference.userId) ?? preference;
    return [...rows.filter((p) => p.userId !== preference.userId), { ...current, ...change }];
  });
}


/** Marca o quita una pantalla de los favoritos de quien entra. Solo cuentan las que puede abrir. */
export async function saveFavorite(id: string, on: boolean): Promise<void> {
  const viewer = await requireViewer();
  const allowed = visiblePages(viewer).map((p) => p.id as string);
  const rest = (viewer.preference.favorites ?? []).filter((x) => x !== id && allowed.includes(x));
  await savePreference({ favorites: on && allowed.includes(id) ? [...rest, id] : rest });
}

export const recordSignIn = (userId: string) => audit(userId, "signed_in", "");

/** Guarda el acomodo de un tablero para quien entra. Una lista vacía regresa al acomodo inicial. */
export async function saveBoard(id: string, input: unknown): Promise<void> {
  const viewer = await requireViewer();
  if (!(BOARDS as readonly string[]).includes(id)) throw new Error("Tablero desconocido");
  const { [id]: _, ...rest } = viewer.preference.boards ?? {}, items = cleanBoard(input);
  await savePreference({ boards: items.length ? { ...rest, [id]: items } : rest });
}
