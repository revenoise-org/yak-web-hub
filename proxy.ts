import { NextResponse, type NextRequest } from "next/server";
import { internalPath } from "@/lib/routing";

/** Solo decide la superficie. La sesión y los permisos se revisan al leer los datos (lib/data). */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = internalPath(request.headers.get("host"), url.pathname);
  return NextResponse.rewrite(url);
}

export const config = { matcher: ["/((?!_next/|brand/|favicon.ico|icon.svg).*)"] };
