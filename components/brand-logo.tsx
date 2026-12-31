import { cn } from "@/lib/utils";

/** Logo oficial del brandbook. `mark`: solo el isotipo, que es el uso principal. `light`: para fondos oscuros. */
export function BrandLogo({ className, mark, light }: { className?: string; mark?: boolean; light?: boolean }) {
  const [shape, width, height] = mark ? ["isotipo", 1681, 1477] : ["logo-completo", 1805, 1335];
  return <img src={`/brand/yak_${shape}_${light ? "blanco" : "noche"}.svg`} alt="The Yak Lake House" width={width} height={height} className={cn("w-auto", className)} />;
}
