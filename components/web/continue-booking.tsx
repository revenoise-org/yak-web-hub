"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import type { WebStrings } from "@/lib/i18n/web";
import type { WebLang } from "@/lib/data/types";
import { bookingRange, bookingUrl } from "@/lib/web/booking";
import { LOCALES } from "@/lib/web/langs";
import { track } from "@/lib/web/track";
import { useToday } from "./booking-bar";
import { webButton } from "./button";

interface Props { url: string; label: string; lang: WebLang; t: WebStrings["booking"] }

function Choice({ url, label, lang, t }: Props) {
  const params = useSearchParams();
  const today = useToday();
  const range = today ? bookingRange(params.get("checkin"), params.get("checkout"), today) : null;
  const format = (d: string) => new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));
  return (
    <>
      <div className="min-h-16">
        <p className="text-sm">{t.dates}</p>
        <p className="font-heading text-xl font-bold">{range ? `${format(range.checkIn)} – ${format(range.checkOut)}` : <span className="font-sans text-base font-normal">{t.noDates}</span>}</p>
      </div>
      <a href={bookingUrl(url, range)} onClick={() => track("begin_checkout")} className={webButton("primary")}>{label}</a>
    </>
  );
}

/** Marcador del motor de Cloudbeds (fase 7). Mientras, lleva a su página con las fechas elegidas. */
export function ContinueBooking(props: Props) {
  return <Suspense fallback={<a href={props.url} className={webButton("primary")}>{props.label}</a>}><Choice {...props} /></Suspense>;
}
