import "server-only";
import { buildHome } from "@/lib/hub/home";
import { can } from "@/lib/permissions/check";
import { upcomingSlots } from "./agenda";
import { requireViewer } from "./index";
import { hostelToday } from "./metrics";

export async function getHome() {
  const viewer = await requireViewer();
  return buildHome(viewer, { ...(await hostelToday()), events: can(viewer, "agenda_week", "view") ? await upcomingSlots() : [] });
}
