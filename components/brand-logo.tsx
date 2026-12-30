import { cn } from "@/lib/utils";

/** Logo oficial del brandbook. `mark`: solo el isotipo, que es el uso principal. `light`: para fondos oscuros. */
export function BrandLogo({ className, mark, light }: { className?: string; mark?: boolean; light?: boolean }) {
  const [file, width, height] = mark ? [light ? "isotipo-blanco" : "isotipo-noche", 900, 790] : [light ? "logo-blanco" : "logo-noche", light ? 500 : 900, light ? 370 : 665];
  return <img src={`/brand/${file}.png`} alt="The Yak Lake House" width={width} height={height} className={cn("w-auto", className)} />;
}
