import { cn } from "@/lib/utils";

/** El texto siempre dice el estado; el color solo ayuda. */
const tones: Record<string, string> = {
  new: "bg-arena text-noche", pending: "bg-arena text-noche",
  approved: "bg-primary text-primary-foreground", scheduled: "bg-laguna text-noche",
  in_review: "bg-laguna text-noche", in_progress: "bg-laguna text-noche",
  done: "bg-primary text-primary-foreground", confirmed: "bg-primary text-primary-foreground",
  rejected: "border border-input text-muted-foreground", cancelled: "border border-input text-muted-foreground",
};
export function StatusTag({ status, label }: { status: string; label: string }) {
  return <span className={cn("inline-block shrink-0 rounded-md px-2 py-0.5 text-sm font-medium", tones[status])}>{label}</span>;
}
