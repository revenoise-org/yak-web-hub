import type { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { sessionCookie, supabaseEnv } from "./env";

/** Renueva la sesión antes de abrir la pantalla. `respond` arma la respuesta con las cookies ya renovadas. */
export async function withSession(request: NextRequest, respond: () => NextResponse): Promise<NextResponse> {
  const { url, publishable } = supabaseEnv();
  let response = respond();
  const client = createServerClient(url, publishable, {
    cookieOptions: sessionCookie,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        for (const c of list) request.cookies.set(c.name, c.value);
        response = respond();
        for (const c of list) response.cookies.set(c.name, c.value, c.options);
        for (const [k, v] of Object.entries(headers)) response.headers.set(k, v);
      },
    },
  });
  await client.auth.getClaims();
  return response;
}
