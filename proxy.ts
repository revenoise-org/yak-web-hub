import { NextResponse, type NextRequest } from "next/server";
import { routeRequest, surfaceForHost } from "@/lib/routing";
import { hubPolicy, isFilePath, webPolicy } from "@/lib/security";
import { supabaseEnv, usesBase } from "@/lib/supabase/env";
import { withSession } from "@/lib/supabase/proxy";
import { WEB_LANG_COOKIE } from "@/lib/web/langs";

/** Decide la superficie y el idioma, y renueva la sesión del Hub. Quién es y qué puede hacer se revisa al leer los datos (lib/data). */
export async function proxy(request: NextRequest) {
  const { headers, cookies, nextUrl } = request;
  const target = routeRequest({
    host: headers.get("host"),
    pathname: nextUrl.pathname,
    acceptLanguage: headers.get("accept-language"),
    cookieLang: cookies.get(WEB_LANG_COOKIE)?.value,
    userAgent: headers.get("user-agent"),
  });
  // Nunca existió aquí: se contesta corto, sin preparar una página.
  if (target.type === "gone") return new NextResponse(null, { status: 410, headers: { "Cache-Control": "public, max-age=86400" } });
  if (target.type === "redirect") {
    // Con el dominio y el puerto con los que llegó la persona.
    const origin = `${nextUrl.protocol}//${headers.get("host") ?? nextUrl.host}`;
    return new NextResponse(null, {
      status: target.permanent ? 308 : 307,
      headers: { Location: `${origin}${target.path}${nextUrl.search}`, ...(target.permanent ? { "Cache-Control": "public, max-age=3600" } : { "Cache-Control": "private, no-store", Vary: "Accept-Language, Cookie, User-Agent" }) },
    });
  }
  const url = nextUrl.clone();
  url.pathname = target.path;
  const hub = surfaceForHost(headers.get("host")) === "hub", base = usesBase();
  const policy = isFilePath(nextUrl.pathname) ? "" : hub ? hubPolicy(crypto.randomUUID().replaceAll("-", ""), base ? supabaseEnv().url : "") : webPolicy(nextUrl.pathname);
  const open = () => {
    const inside = new Headers(request.headers);
    // De aquí toma Next el sello de la visita para sus propios códigos. Lo que mande el navegador no cuenta.
    inside.delete("content-security-policy");
    if (hub && policy) inside.set("content-security-policy", policy);
    const response = NextResponse.rewrite(url, { request: { headers: inside } });
    if (policy) response.headers.set("Content-Security-Policy", policy);
    return response;
  };
  return hub && base ? withSession(request, open) : open();
}

export const config = { matcher: ["/((?!_next/|media/|photos/|brand/|favicon.ico|icon.svg).*)"] };
