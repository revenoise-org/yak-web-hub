import { Badge, type BadgeTone } from "@/components/ui/surface";

/** El texto siempre dice el estado; el color solo ayuda. */
const tones: Record<string, BadgeTone> = {
  new: "arena", pending: "arena", approved: "strong", done: "strong", confirmed: "strong",
  scheduled: "laguna", in_review: "laguna", in_progress: "laguna", rejected: "outline", cancelled: "outline",
};
export function StatusTag({ status, label }: { status: string; label: string }) {
  return <Badge tone={tones[status]}>{label}</Badge>;
}
