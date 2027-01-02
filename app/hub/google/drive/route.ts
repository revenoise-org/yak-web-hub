import { cookies, headers } from "next/headers";
import { getViewer } from "@/lib/data";
import { canConnect, saveDriveLink } from "@/lib/data/flyer-drive";
import { DRIVE_STATE, driveReturn } from "@/lib/hub/drive-link";
import { hubOrigin } from "@/lib/routing";

/** Regreso de Google después de elegir la carpeta de los flyers. */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams, jar = await cookies(), origin = hubOrigin((await headers()).get("host"));
  const state = jar.get(DRIVE_STATE)?.value, viewer = await getViewer();
  jar.delete({ name: DRIVE_STATE, path: "/google/drive" });
  const back = (problem?: string) => new Response(null, { status: 303, headers: { Location: `${origin}/agenda/flyers${problem ? `?drive=${problem}` : ""}`, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
  if (!viewer || !canConnect(viewer)) return new Response(null, { status: 404 });
  const code = q.get("code");
  if (!state || state !== q.get("state") || !code) return back("cancelled");
  return back((await saveDriveLink(code, q.get("picked_file_ids") ?? "", driveReturn(origin))).problem);
}
