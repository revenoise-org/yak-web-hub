import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Mensaje de pantalla completa: sin acceso, no existe, no disponible. */
export function Message({ title, text, back, code }: { title: string; text: string; back?: string; /** Número grande, como 404. */ code?: string }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-start gap-4 py-12">
      {code && <p aria-hidden className="font-heading text-8xl leading-none font-extrabold text-primary/25 select-none sm:text-9xl">{code}</p>}
      <h1 className="text-3xl">{title}</h1>
      <p className="text-lg text-muted-foreground">{text}</p>
      {back && <Button asChild><Link href="/">{back}</Link></Button>}
    </div>
  );
}
