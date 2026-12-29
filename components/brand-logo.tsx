import { cn } from "@/lib/utils";

/** Marcador genérico. Se cambia por el logo oficial desde Web configuration (fase 3). */
export function BrandLogo({ className }: { className?: string }) {
  return <span className={cn("font-heading text-lg leading-none font-extrabold uppercase", className)}>The Yak Lake House</span>;
}
