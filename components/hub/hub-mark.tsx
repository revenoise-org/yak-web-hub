import { BrandLogo } from "@/components/brand-logo";
import type { HubBrand } from "@/lib/data/types";
import { cn } from "@/lib/utils";

/** Logo del Hub: el propio si lo hay, o el de la marca. Sin `tone` sigue al modo claro u oscuro. */
export function HubMark({ brand, tone, className }: { brand?: HubBrand; tone?: "light" | "dark"; className?: string }) {
  const draw = (dark: boolean, more?: string) => brand?.logo
    ? <img src={(dark && brand.logoDark) || brand.logo} alt="" className={cn("w-auto max-w-44 object-contain object-left", className, more)} />
    : <BrandLogo mark light={dark} className={cn(className, more)} />;
  return tone ? draw(tone === "dark") : <>{draw(false, "dark:hidden")}{draw(true, "hidden dark:block")}</>;
}
