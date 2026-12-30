import "server-only";
import { homeSample } from "@/data/seed/home";
import { buildHome } from "@/lib/hub/home";
import { can } from "@/lib/permissions/check";
import { upcomingSlots } from "./agenda";
import { requireViewer } from "./index";

export async function getHome() {
  const viewer = await requireViewer();
  return buildHome(viewer, { ...homeSample, events: can(viewer, "agenda_week", "view") ? await upcomingSlots() : [] });
}
