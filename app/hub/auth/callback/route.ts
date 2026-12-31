import type { EmailOtpType } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { enter } from "@/lib/data/session";
import { usesBase } from "@/lib/supabase/env";
import { personClient } from "@/lib/supabase/server";

/** Aquí regresan Google y el enlace del correo. Siempre termina en el Hub o en la entrada, nunca en otra dirección. */
export async function GET(request: NextRequest) {
  const go = (path: string) => new Response(null, { status: 303, headers: { Location: path, "Cache-Control": "private, no-store" } });
  if (!usesBase()) return go("/login");
  const q = request.nextUrl.searchParams, code = q.get("code"), hash = q.get("token_hash"), type = q.get("type");
  const { auth } = await personClient();
  if (code || hash) {
    const { error } = code ? await auth.exchangeCodeForSession(code) : await auth.verifyOtp({ token_hash: hash!, type: (type ?? "email") as EmailOtpType });
    if (error) return go("/login?error=link");
  }
  try { return go((await enter()) ? "/" : "/login"); } catch (e) {
    console.error("No se pudo entrar", e instanceof Error ? e.message : "");
    return go("/login?error=link");
  }
}
