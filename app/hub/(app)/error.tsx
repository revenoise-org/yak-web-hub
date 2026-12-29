"use client";

import { Button } from "@/components/ui/button";
import { hubStrings } from "@/lib/i18n/hub";

export default function HubError({ reset }: { error: Error; reset: () => void }) {
  const lang = typeof document !== "undefined" && document.documentElement.lang === "en" ? "en" : "es";
  const t = hubStrings[lang].error;
  return (
    <div role="alert" className="mx-auto flex max-w-lg flex-col items-start gap-4 py-12">
      <h1 className="text-3xl">{t.title}</h1>
      <p className="text-lg text-muted-foreground">{t.text}</p>
      <Button onClick={reset}>{t.retry}</Button>
    </div>
  );
}
