"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Check, Users } from "lucide-react";
import { findRooms } from "@/app/web/actions";
import type { WebLang } from "@/lib/data/types";
import type { WebStrings } from "@/lib/i18n/web";
import { bookingUrl } from "@/lib/web/booking";
import { LOCALES } from "@/lib/web/langs";
import { nightsOf, staySearch, type OffersResult, type RoomOffer, type StaySearch } from "@/lib/web/stay";
import { track } from "@/lib/web/track";
import { cn } from "@/lib/utils";
import { Guests, StayFields, useStay, useToday } from "./booking-bar";
import { webButton } from "./button";
import { Picture } from "./media";
import { Features, type RoomCard } from "./rooms";

export interface FlowRoom extends Omit<RoomCard, "marks"> { people: number; code: string }
interface Props { url: string; lang: WebLang; t: WebStrings; rooms: FlowRoom[]; card: { title: string; text: string; button: string } }

/** Cada paso es una dirección: el botón de regresar del navegador va al paso anterior y el enlace se puede compartir. */
const go = (params: URLSearchParams) => { window.history.pushState(null, "", `?${params}`); };

function Steps({ now, t }: { now: number; t: WebStrings["flow"] }) {
  return (
    <ol className="flex items-center gap-1.5 text-sm sm:gap-4 sm:text-base">
      {[t.dates, t.room, t.confirm].map((name, i) => (
        <li key={name} aria-current={i === now ? "step" : undefined} className={cn("flex items-center gap-1.5 font-medium not-last:flex-1 sm:gap-3", i > now && "opacity-60")}>
          <span className={cn("grid size-7 shrink-0 place-items-center rounded-full font-heading text-sm font-bold", i <= now ? "bg-noche text-espuma" : "ring-1 ring-noche")}>{i < now ? <Check aria-hidden className="size-4" /> : i + 1}</span>{name}
          {i < 2 && <span aria-hidden className="h-px min-w-1 flex-1 bg-noche/25" />}
        </li>))}
    </ol>
  );
}

function SearchForm({ search, params, lang, t }: { search: StaySearch | null; params: URLSearchParams; lang: WebLang; t: WebStrings }) {
  const state = useStay(search ?? undefined);
  const [people, setPeople] = useState({ adults: search?.adults ?? 2, children: search?.children ?? 0 });
  return (
    <form className="mt-8 grid grid-cols-2 items-end gap-x-3 gap-y-4 rounded-[22px] bg-laguna p-4 sm:gap-4 sm:p-6 lg:grid-cols-[1fr_1fr_auto_auto]" aria-label={t.booking.label} onSubmit={(e) => {
      e.preventDefault();
      if (!state.ready()) return;
      const next = new URLSearchParams(params);
      for (const [k, v] of Object.entries({ checkin: state.stay.checkIn, checkout: state.stay.checkOut, adults: people.adults, children: people.children })) next.set(k, String(v));
      track("search", { checkin: state.stay.checkIn, checkout: state.stay.checkOut });
      go(next);
    }}>
      <StayFields t={t.booking} lang={lang} state={state} />
      <div className="max-lg:col-span-2"><Guests value={people} onChange={setPeople} t={t.flow} /></div>
      <button className={webButton("dark", "min-h-11 max-lg:col-span-2")}>{t.flow.search}</button>
    </form>
  );
}

function Flow({ url, lang, t: all, rooms, card }: Props) {
  const t = all.flow, params = useSearchParams(), today = useToday();
  const search = today ? staySearch({ checkIn: params.get("checkin"), checkOut: params.get("checkout"), adults: params.get("adults"), children: params.get("children") }, today) : null;
  const [tries, setTries] = useState(0);
  const key = search ? `${search.checkIn}|${search.checkOut}|${search.adults}|${search.children}|${tries}` : "";
  const [found, setFound] = useState<{ key: string; result: OffersResult }>();
  useEffect(() => {
    if (!key) return;
    let live = true;
    const [checkIn, checkOut, adults, children] = key.split("|");
    findRooms({ checkIn, checkOut, adults, children }).catch((): OffersResult => ({ status: "failed" })).then((result) => { if (live) setFound({ key, result }); });
    return () => { live = false; };
  }, [key]);
  const result = found?.key === key ? found.result : undefined;

  const date = (d: string) => new Intl.DateTimeFormat(LOCALES[lang], { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));
  const money = (n: number, currency: string) => new Intl.NumberFormat(LOCALES[lang], { style: "currency", currency, currencyDisplay: "code", maximumFractionDigits: 0 }).format(n);
  const pick = (id: string | null) => { const next = new URLSearchParams(params); if (id) next.set("room", id); else next.delete("room"); go(next); window.scrollTo({ top: 0 }); };
  const nights = search ? nightsOf(search) : 0;
  const offerOf = (id: string) => (result?.status === "ok" ? result.rooms.find((r) => r.item === id) : undefined);
  // Lo que está en Cloudbeds y todavía no tiene ficha en la web también se puede reservar.
  const extra = result?.status === "ok" ? result.rooms.filter((r) => r.name && !rooms.some((x) => x.id === r.item)).map((r): FlowRoom => ({ id: r.item, href: "", name: r.name!, text: "", kind: r.shared ? "shared" : "private", features: [], photos: [], people: 0, code: r.code })) : [];
  // Con Cloudbeds conectado, una ficha sin enlazar no se puede reservar: no sale, para no decir que está llena.
  const list = [...(result?.status === "ok" ? rooms.filter((r) => offerOf(r.id)) : rooms), ...extra], room = list.find((r) => r.id === params.get("room"));
  const known = result?.status === "ok";
  /** Con precios de verdad, solo se elige lo que tiene lugar. Sin ellos, todo: el lugar se ve en el último paso. */
  const open = (r: FlowRoom) => (known ? !!offerOf(r.id)?.fits : true);
  const step = search && room && (!result || open(room)) ? 2 : search ? 1 : 0;

  const price = (offer: RoomOffer | undefined) => offer?.total !== undefined && offer.fits && (
    <p><span className="block text-sm">{t.total}, {nights} {nights === 1 ? t.night : t.nights}</span><strong className="font-heading text-2xl font-bold">{money(offer.total, offer.currency)}</strong>
      {offer.beds > 1 && <span className="block text-sm">{offer.beds} × {money(offer.each!, offer.currency)} {t.perBed}</span>}</p>
  );
  const problem = result && !known && result.status !== "off" && <p role="alert" className="mt-6 rounded-xl bg-arena p-4">{t.failed} <button type="button" className="font-bold underline underline-offset-4" onClick={() => setTries((n) => n + 1)}>{t.retry}</button></p>;

  if (step === 2 && search && room) {
    const offer = offerOf(room.id);
    const row = (label: string, value: React.ReactNode) => <div className="flex items-baseline justify-between gap-4 py-2.5"><dt>{label}</dt><dd className="text-right font-bold">{value}</dd></div>;
    return (
      <>
        <Steps now={2} t={t} />
        {problem}
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
          <section>
            <Picture file={room.photos[0]} scene={room.scene} alt={room.name} sizes="(min-width:1024px) 44rem, 100vw" priority className="h-56 rounded-[22px] sm:h-72" />
            <div className="mt-5 flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm">{t.chosen}</p><h2 className="text-3xl sm:text-4xl">{room.name}</h2></div>
              <button type="button" onClick={() => pick(null)} className={webButton("line", "min-h-11")}>{t.change}</button></div>
            <dl className="mt-4 divide-y divide-noche/15">
              {row(all.booking.checkIn, date(search.checkIn))}{row(all.booking.checkOut, date(search.checkOut))}
              {row(t.adults, search.adults)}{search.children > 0 && row(t.children, search.children)}
            </dl>
          </section>
          <section className="rounded-[22px] bg-agua p-6 lg:sticky lg:top-6">
            <div className="min-h-16" aria-live="polite">{!result ? t.loading : price(offer) || <p>{t.noPrice}</p>}</div>
            {offer?.total !== undefined && <p className="mt-1 text-sm">{t.note}</p>}
            <h3 className="mt-6 text-2xl">{card.title}</h3><p className="mt-2 text-pretty">{card.text}</p>
            <a href={bookingUrl(url, search, { adults: search.adults, children: search.children, code: offer?.code || room.code })} onClick={() => track("begin_checkout", { content_name: room.name, ...(offer?.total !== undefined && { value: String(offer.total), currency: offer.currency }) })} className={webButton("primary", "mt-5 w-full gap-2 px-4")}>{card.button}<ArrowUpRight aria-hidden className="size-5 shrink-0" /></a>
            <p className="mt-4 text-sm font-bold">{all.booking.payOnArrival}</p>
          </section>
        </div>
      </>
    );
  }
  const shown = known ? [...list].sort((a, b) => Number(open(b)) - Number(open(a))) : list;
  return (
    <>
      <Steps now={step} t={t} />
      <SearchForm key={key} search={search} params={new URLSearchParams(params)} lang={lang} t={all} />
      {search && <div aria-live="polite">
        {!result && <p className="mt-8 text-lg">{t.loading}</p>}
        {problem}
        {result?.status === "off" && <p className="mt-6">{t.noPrice}</p>}
        {known && !list.some(open) && <p className="mt-8 text-lg font-bold">{t.noRooms}</p>}
      </div>}
      {search && result && <ul className="mt-6 flex flex-col gap-4">
        {shown.map((r) => {
          const offer = offerOf(r.id), ok = open(r);
          return (
            <li key={r.id} className={cn("grid grid-cols-1 gap-4 rounded-[22px] bg-espuma p-3 shadow-lift ring-1 ring-noche/10 sm:grid-cols-[13rem_1fr_auto] sm:items-center sm:gap-6 sm:pr-6", !ok && "opacity-65")}>
              <Picture file={r.photos[0]} scene={r.scene} alt={r.name} sizes="(min-width:640px) 13rem, 100vw" className="h-44 rounded-2xl sm:h-36" />
              <div className="min-w-0 px-2 sm:px-0"><p className="text-sm">{all.rooms.kinds[r.kind]}</p><h2 className="text-2xl">{r.name}</h2>
                {r.people > 0 && <p className="mt-1 flex items-center gap-1.5 text-sm"><Users aria-hidden className="size-4" />{t.upTo}: {r.people}</p>}
                {r.features.length > 0 && <div className="mt-3"><Features list={r.features} t={all.rooms} /></div>}</div>
              <div className="flex items-center justify-between gap-4 px-2 pb-2 sm:flex-col sm:items-end sm:px-0 sm:pb-0 sm:text-right">
                <div className="min-w-0">{ok ? price(offer) : <p className="max-w-44 font-medium">{offer && offer.left >= offer.beds ? t.upTo + (r.people ? `: ${r.people}` : "") : t.full}</p>}
                  {ok && offer && offer.left <= 3 && <p className="mt-1 text-sm font-bold">{t.left}: {offer.left}</p>}</div>
                {ok && <button type="button" aria-label={`${t.choose}: ${r.name}`} onClick={() => { track("view_item", { content_name: r.name }); pick(r.id); }} className={webButton("primary", "min-h-11 shrink-0 max-sm:ml-auto max-sm:px-5")}>{t.choose}</button>}
              </div>
            </li>);
        })}
      </ul>}
    </>
  );
}

/** Fechas, habitación y resumen en nuestro sitio. Cloudbeds se abre solo al final, para los datos y la tarjeta. */
export function BookingFlow(props: Props) {
  return <Suspense fallback={<a href={props.url} className={webButton("primary")}>{props.card.button}</a>}><Flow {...props} /></Suspense>;
}
