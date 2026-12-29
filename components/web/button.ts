import { cn } from "@/lib/utils";

const tones = {
  primary: "bg-atardecer text-noche hover:bg-arena",
  dark: "bg-noche text-espuma hover:bg-noche/85",
  line: "border-2 border-noche text-noche hover:bg-noche hover:text-espuma",
};
export const webButton = (tone: keyof typeof tones = "dark", className?: string) =>
  cn("inline-flex min-h-12 items-center justify-center rounded-lg px-6 py-2 text-center font-heading text-sm font-bold uppercase transition-colors", tones[tone], className);
