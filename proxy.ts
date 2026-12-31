import { NextResponse, type NextRequest } from "next/server";
import { routeRequest, surfaceForHost } from "@/lib/routing";
import { usesBase } from "@/lib/supabase/env";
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
  if (target.type === "redirect") {
    // Con el dominio y el puerto con los que llegó la persona.
    const origin = `${nextUrl.protocol}//${headers.get("host") ?? nextUrl.host}`;
    return new NextResponse(null, {
      status: 307,
      headers: { Location: `${origin}${target.path}${nextUrl.search}`, "Cache-Control": "private, no-store", Vary: "Accept-Language, Cookie, User-Agent" },
    });
  }
  const url = nextUrl.clone();
  url.pathname = target.path;
  const open = () => NextResponse.rewrite(url, { request: { headers: request.headers } });
  return surfaceForHost(headers.get("host")) === "hub" && usesBase() ? withSession(request, open) : open();
}

export const config = { matcher: ["/((?!_next/|media/|photos/|brand/|favicon.ico|icon.svg).*)"] };
