import { client } from "@/client";
import { cn } from "@/lib/utils";

/** Logo oficial del brandbook. `mark`: solo el isotipo, que es el uso principal. `light`: para fondos oscuros. */
export function BrandLogo({ className, mark, light }: { className?: string; mark?: boolean; light?: boolean }) {
  const logo = mark ? client.logos.symbol : client.logos.full;
  return <img src={light ? logo.light : logo.dark} alt={client.name} width={logo.width} height={logo.height} className={cn("w-auto", className)} />;
}
