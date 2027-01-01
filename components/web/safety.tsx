import { ShieldCheck } from "lucide-react";
import type { WebStrings } from "@/lib/i18n/web";
import { cn } from "@/lib/utils";

/** Aviso contra fraudes: nadie cobra por teléfono ni por WhatsApp. En el pie, en Contacto y antes de dejar la tarjeta. */
export const SafetyNote = ({ t, className }: { t: WebStrings["safety"]; className?: string }) =>
  <p className={cn("flex items-start gap-3 text-pretty", className)}><ShieldCheck aria-hidden className="size-6 shrink-0" /><span><strong>{t.title}.</strong> {t.text}</span></p>;
