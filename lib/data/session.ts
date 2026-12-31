import "server-only";
import { randomUUID } from "node:crypto";
import { supabaseEnv, usesBase } from "@/lib/supabase/env";
import { personClient } from "@/lib/supabase/server";
import { audit } from "./audit";
import { systemStore } from "./store";
import type { User } from "./types";

/** Entrada real: Google o enlace por correo, y solo con invitación. Aquí nadie tiene permisos todavía. */
const clean = (email: string) => email.trim().toLowerCase();
export interface Account { id: string; email: string; name?: string }

/** Une la cuenta con su ficha, o estrena su invitación. `null`: nadie la ha invitado o ya no tiene acceso. */
export async function admit(account: Account): Promise<User | null> {
  const email = clean(account.email), now = new Date().toISOString();
  const users = await systemStore.read("users");
  const known = users.find((u) => u.authId === account.id);
  if (known) return known.active ? known : null;
  const same = users.find((u) => clean(u.email) === email);
  if (same) {
    // Ya tiene ficha: solo se une si está activa y nadie más la usa.
    if (!same.active || same.authId) return null;
    const joined = { ...same, authId: account.id };
    await systemStore.update("users", (rows) => rows.map((u) => (u.id === same.id && !u.authId && u.active ? joined : u)));
    return (await systemStore.read("users")).find((u) => u.authId === account.id && u.active) ?? null;
  }
  const open = (await systemStore.read("invitations")).find((i) => i.email === email && !i.acceptedAt && i.expiresAt > now);
  if (!open) return null;
  const [firstName, ...rest] = (account.name?.trim() || email.split("@")[0]).slice(0, 120).split(/\s+/);
  const user: User = { id: randomUUID(), firstName, lastName: rest.join(" "), email, levelId: open.levelId, active: true, authId: account.id };
  // Un correo y una cuenta no se repiten en la base: aunque el enlace se abra dos veces, entra una sola persona.
  await systemStore.add("users", [user]);
  await systemStore.update("invitations", (rows) => rows.map((i) => (i.id === open.id ? { ...i, acceptedAt: now, updatedAt: now } : i)));
  return user;
}

/** ¿Vale la pena mandarle un enlace? La pantalla responde igual en los dos casos, para no revelar quién tiene acceso. */
export async function mayEnter(input: string): Promise<boolean> {
  const email = clean(input), now = new Date().toISOString();
  const [users, invitations] = await Promise.all([systemStore.read("users"), systemStore.read("invitations")]);
  const user = users.find((u) => clean(u.email) === email);
  return user ? user.active : invitations.some((i) => i.email === email && !i.acceptedAt && i.expiresAt > now);
}

/** Después de Google o del enlace. La cuenta se pregunta a Supabase, no se toma de la cookie. */
export async function enter(): Promise<boolean> {
  const { data } = await (await personClient()).auth.getUser();
  const u = data.user;
  if (!u?.email || !u.email_confirmed_at) return false;
  const name = u.user_metadata?.full_name;
  const user = await admit({ id: u.id, email: u.email, ...(typeof name === "string" && { name }) });
  if (user) await audit(user.id, "signed_in", "");
  return !!user;
}

/** Cuenta con sesión, tenga o no permiso de entrar. */
export async function accountId(): Promise<string | null> {
  if (!usesBase()) return null;
  const { data } = await (await personClient()).auth.getClaims();
  return data?.claims.sub ?? null;
}

/** El botón de Google sale solo cuando ya está conectado en Supabase. */
export async function googleReady(): Promise<boolean> {
  const { url, publishable } = supabaseEnv();
  try {
    const r = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: publishable }, cache: "no-store", signal: AbortSignal.timeout(4000) });
    return r.ok && !!((await r.json()) as { external?: { google?: boolean } }).external?.google;
  } catch { return false; }
}
