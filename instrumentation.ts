import type { Instrumentation } from "next";

/** Todo error del servidor queda documentado en Settings → Monitoreo. */
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  try {
    const { recordAppError } = await import("@/lib/data/monitoring");
    const cookie = String(request.headers.cookie ?? "");
    await recordAppError(error, request.path, context.routeType, /(?:^|;\s*)yak_demo_user=([\w-]+)/.exec(cookie)?.[1]);
  } catch (e) { console.error("No se pudo documentar un error", e instanceof Error ? e.name : ""); }
};
