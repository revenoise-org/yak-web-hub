import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Mensaje de pantalla completa: sin acceso, no existe, no disponible. */
export function Message({ title, text, back }: { title: string; text: string; back?: string }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-start gap-4 py-12">
      <h1 className="text-3xl">{title}</h1>
      <p className="text-lg text-muted-foreground">{text}</p>
      {back && <Button asChild><Link href="/">{back}</Link></Button>}
    </div>
  );
}
