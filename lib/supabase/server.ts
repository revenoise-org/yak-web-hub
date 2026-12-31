import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Connection, DbRow } from "@/lib/data/db-store";
import { sessionCookie, supabaseEnv } from "./env";

/** Con la sesión de quien entra: la base aplica sus permisos. Uno por solicitud, nunca compartido. */
export const personClient = cache(async (): Promise<SupabaseClient> => {
  const { url, publishable } = supabaseEnv(), jar = await cookies();
  return createServerClient(url, publishable, {
    cookieOptions: sessionCookie,
    cookies: {
      getAll: () => jar.getAll(),
      // Una pantalla no puede escribir cookies; ahí la sesión ya la renovó proxy.ts.
      setAll: (list) => { try { for (const c of list) jar.set(c.name, c.value, c.options); } catch { /* ver arriba */ } },
    },
  });
});

/** Con la llave del servidor: no aplica permisos. Quien la usa los revisa antes. */
export const systemClient = cache((): SupabaseClient => {
  const { url, secret } = supabaseEnv();
  return createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
});

/** La base entrega máximo 1000 renglones por lectura. */
const PAGE = 1000;
const fail = (e: { code?: string; message: string }) => Object.assign(new Error(`Base de datos: ${e.message}`), { code: e.code });

export const connectionOf = (client: SupabaseClient): Connection => ({
  async read(table, latest) {
    const rows: DbRow[] = [];
    for (let from = 0; ; from += PAGE) {
      const size = latest ? Math.min(PAGE, latest - from) : PAGE;
      const { data, error } = await client.from(table).select("*").order("position", { ascending: !latest }).range(from, from + size - 1);
      if (error) throw fail(error);
      rows.push(...data);
      if (data.length < size || rows.length === latest) return latest ? rows.reverse() : rows;
    }
  },
  async save(changes) {
    const { error } = await client.rpc("save_changes", { changes });
    if (error) throw fail(error);
  },
});
