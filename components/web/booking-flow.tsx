"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, Plus, Users } from "lucide-react";
import { findRooms } from "@/app/web/actions";
import type { WebLang } from "@/lib/data/types";
import type { WebStrings } from "@/lib/i18n/web";
import { bookingUrl, checkoutUrl } from "@/lib/web/booking";
import { LOCALES } from "@/lib/web/langs";
import { MAX_CHILDREN, nightsOf, payable, staySearch, type OffersResult, type RoomOffer, type RoomRate, type StaySearch } from "@/lib/web/stay";
import { track } from "@/lib/web/track";
import { cn } from "@/lib/utils";
import { Guests, StayFields, useStay, useToday } from "./booking-bar";
import { Steps } from "./booking-steps";
import { webButton } from "./button";
import { SafetyNote } from "./safety";
import { Picture } from "./media";
import { CompareRates, RateRows, regularOver } from "./rates";
import { Features, type RoomCard } from "./rooms";

export interface FlowRoom extends Omit<RoomCard, "marks"> { people: number; code: string }
interface Props { url: string; /** Último paso en nuestro sitio. Sin él, se abre Cloudbeds. */ checkout?: string; /** Página del reglamento. */ rules: string; lang: WebLang; t: WebStrings; rooms: FlowRoom[]; card: { title: string; text: string; button: string } }

/** Cada paso es una dirección: el botón de regresar del navegador va al paso anterior y el enlace se puede compartir. */
const go = (params: URLSearchParams) => { window.history.pushState(null, "", `?${params}`); };

function SearchForm({ search, params, lang, t }: { search: StaySearch | null; params: URLSearchParams; lang: WebLang; t: WebStrings }) {
  const state = useStay(search ?? undefined);
  const [people, setPeople] = useState({ adults: search?.adults ?? 2, children: search?.children ?? 0 });
  return (
    <form className="mt-6 grid grid-cols-2 items-end gap-3 rounded-[22px] bg-laguna p-4 sm:gap-4 sm:p-6 lg:grid-cols-[1fr_1fr_auto_auto]" aria-label={t.booking.label} onSubmit={(e) => {
      e.preventDefault();
      if (!state.ready()) return;
      const next = new URLSearchParams(params);
      for (const [k, v] of Object.entries({ checkin: state.stay.checkIn, checkout: state.stay.checkOut, adults: people.adults, children: people.children })) next.set(k, String(v));
      track("search", { checkin: state.stay.checkIn, checkout: state.stay.checkOut });
      go(next);
    }}>
      <StayFields t={t.booking} lang={lang} state={state} />
      <div className={MAX_CHILDREN ? "max-lg:col-span-2" : undefined}><Guests value={people} onChange={setPeople} t={t.flow} /></div>
      <button className={webButton("dark", cn("min-h-11 max-sm:px-3 max-sm:tracking-normal", MAX_CHILDREN > 0 && "max-lg:col-span-2"))}>{t.flow.search}</button>
    </form>
  );
}

function Flow({ url, checkout, rules, lang, t: all, rooms, card }: Props) {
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
  /** Con centavos, como en el resumen de Cloudbeds. */
  const exact = (n: number, currency: string) => new Intl.NumberFormat(LOCALES[lang], { style: "currency", currency, currencyDisplay: "code" }).format(n);
  const rateKey = (r: RoomRate) => r.name || "normal";
  // Quien llega desde la página de una habitación la ve primero, con sus tarifas abiertas.
  const wanted = params.get("room"), [shownRates, setShownRates] = useState<string | undefined>(wanted ?? undefined), [leaving, setLeaving] = useState<string>();
  // Al regresar con el botón del navegador, la página puede volver tal como se quedó.
  useEffect(() => { const back = () => setLeaving(undefined); addEventListener("pageshow", back); return () => removeEventListener("pageshow", back); }, []);
  const pick = (id: string | null, rate?: RoomRate) => { const next = new URLSearchParams(params); if (id) next.set("room", id); else next.delete("room"); if (rate) next.set("rate", rateKey(rate)); else next.delete("rate"); go(next); window.scrollTo({ top: 0 }); };
  const nights = search ? nightsOf(search) : 0;
  const offerOf = (id: string) => (result?.status === "ok" ? result.rooms.find((r) => r.item === id) : undefined);
  // Lo que está en Cloudbeds y todavía no tiene ficha en la web también se puede reservar.
  const extra = result?.status === "ok" ? result.rooms.filter((r) => r.name && !rooms.some((x) => x.id === r.item)).map((r): FlowRoom => ({ id: r.item, href: "", name: r.name!, text: "", kind: r.shared ? "shared" : "private", features: [], photos: [], people: 0, code: r.code })) : [];
  // Con Cloudbeds conectado, una ficha sin enlazar no se puede reservar: no sale, para no decir que está llena.
  const list = [...(result?.status === "ok" ? rooms.filter((r) => offerOf(r.id)) : rooms), ...extra], room = list.find((r) => r.id === params.get("room"));
  const known = result?.status === "ok";
  /** Con precios de verdad, solo se elige lo que tiene lugar. Sin ellos, todo: el lugar se ve en el último paso. */
  const open = (r: FlowRoom) => (known ? !!offerOf(r.id)?.fits : true);
  /** El resumen solo sale si no hay precios o no hay último paso en nuestro sitio. Lo normal es ir directo a los datos. */
  const step = search && room && (!checkout || (result && !known)) && (!result || open(room)) ? 2 : search ? 1 : 0;

  const price = (offer: RoomOffer | undefined, rate: { total?: number; tax?: number } | undefined = offer, show = money) => {
    if (!offer || rate?.total === undefined || !offer.fits) return false;
    const total = payable({ total: rate.total, tax: rate.tax }), was = regularOver(offer, total);
    return (
      <p><span className="block text-sm">{rate.tax === undefined ? t.totalOut : t.total}, {nights} {nights === 1 ? t.night : t.nights}</span>{was && <s className="mr-2 text-base max-sm:text-sm"><span className="sr-only">{t.normal}: </span>{show(was, offer.currency)}</s>}<strong className="font-heading text-2xl font-bold">{show(total, offer.currency)}</strong>
        {offer.beds > 1 && <span className="block text-sm">{offer.beds} × {show(total / offer.beds, offer.currency)} {t.perBed}</span>}</p>);
  };
  const problem = result && !known && result.status !== "off" && <p role="alert" className="mt-6 rounded-xl bg-arena p-4">{t.failed} <button type="button" className="font-bold underline underline-offset-4" onClick={() => setTries((n) => n + 1)}>{t.retry}</button></p>;

  if (step === 2 && search && room) {
    const offer = offerOf(room.id), code = offer?.code || room.code, rate = offer?.rates.find((r) => rateKey(r) === params.get("rate")) ?? offer?.rates[0], { total, tax } = rate ?? offer ?? {}, terms = result?.status === "ok" ? result.terms : undefined;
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
              {rate && offer!.rates.length > 1 && row(t.rate, rate.name || t.normal)}
            </dl>
            <div className="mt-8"><h3 className="text-2xl">{t.before}</h3>
              <h4 className="mt-3 font-bold">{t.cancel}</h4><p className="mt-1 max-w-prose whitespace-pre-line text-pretty">{t.cancelText}</p>
              {terms && <details className="group mt-4 border-y border-noche/15"><summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 font-bold [&::-webkit-details-marker]:hidden">{t.terms}<Plus aria-hidden className="size-5 transition-transform group-open:rotate-45" /></summary><p className="max-w-prose pb-5 text-sm leading-relaxed break-words whitespace-pre-line">{terms}</p></details>}
              <a href={rules} target="_blank" rel="noopener" className="mt-2 inline-flex min-h-11 items-center font-medium underline underline-offset-4">{all.nav.rules}</a>
            </div>
          </section>
          <section className="rounded-[22px] bg-agua p-6 lg:sticky lg:top-6">
            <div className="min-h-16" aria-live="polite">{!result ? t.loading : price(offer, rate, exact) || <p>{t.noPrice}</p>}</div>
            {offer && total !== undefined && (tax === undefined ? <p className="mt-1 text-sm">{t.note}</p> : tax > 0 && <dl className="mt-3 border-t border-noche/15 pt-2 text-sm">
              {[[t.subtotal, total], [t.taxes, tax]].map(([name, n]) => <div key={name} className="flex justify-between gap-4 py-0.5"><dt>{name}</dt><dd>{exact(Number(n), offer.currency)}</dd></div>)}</dl>)}
            {!checkout && rate?.name && offer!.rates.length > 1 && <p className="mt-4 rounded-xl bg-espuma p-3 text-sm">{t.pickRate} <strong className="break-words">{rate.name}</strong></p>}
            <h3 className="mt-6 text-2xl">{card.title}</h3><p className="mt-2 text-pretty">{card.text}</p>
            <a href={checkout ? checkoutUrl(checkout, search, { adults: search.adults, children: search.children, code, plan: rate?.plan }) : bookingUrl(url, search, { adults: search.adults, children: search.children, code })} onClick={() => track("begin_checkout", { content_name: room.name, ...(offer && total !== undefined && { value: String(total), currency: offer.currency }) })} className={webButton("primary", "mt-5 w-full gap-2 px-4")}>{card.button}{checkout ? <ArrowRight aria-hidden className="size-5 shrink-0" /> : <ArrowUpRight aria-hidden className="size-5 shrink-0" />}</a>
            <p className="mt-4 text-sm font-bold">{all.booking.payOnArrival}</p>
            <SafetyNote t={all.safety} className="mt-4 text-sm" />
          </section>
        </div>
      </>
    );
  }
  const choose = (id: string, name: string, rate?: RoomRate) => {
    track("view_item", { content_name: name });
    const offer = offerOf(id), chosen = rate ?? offer?.rates[0];
    // Página completa: el motor solo lee la dirección al cargar.
    if (checkout && search && offer && chosen) { setLeaving(id); location.assign(checkoutUrl(checkout, search, { adults: search.adults, children: search.children, code: offer.code, plan: chosen.plan })); } else pick(id, rate);
  };
  const compared = list.flatMap((r) => { const offer = offerOf(r.id); return offer && open(r) && offer.rates.length ? [{ id: r.id, name: r.name, offer }] : []; });
  const shown = known ? [...list].sort((a, b) => Number(b.id === wanted) - Number(a.id === wanted) || Number(open(b)) - Number(open(a))) : list;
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
      {search && compared.length > 0 && <div className="mt-6 flex justify-end"><CompareRates rooms={compared} money={money} onPick={(id, rate) => choose(id, compared.find((r) => r.id === id)!.name, rate)} t={t} /></div>}
      {search && result && <ul className="mt-6 flex flex-col gap-4">
        {shown.map((r) => {
          const offer = offerOf(r.id), ok = open(r), many = ok && !!offer && offer.rates.length > 1, unfolded = many && shownRates === r.id;
          return (
            <li key={r.id} className={cn("grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-3 rounded-[22px] bg-espuma p-3 shadow-lift ring-1 ring-noche/10 sm:grid-cols-[13rem_1fr_auto] sm:items-center sm:gap-6 sm:pr-6", !ok && "opacity-65")}>
              <Picture file={r.photos[0]} scene={r.scene} alt={r.name} sizes="(min-width:640px) 13rem, 7rem" className="h-full min-h-24 rounded-2xl sm:h-36" />
              <div className="min-w-0"><p className="text-sm">{all.rooms.kinds[r.kind]}</p><h2 className="text-2xl leading-tight">{r.name}</h2>
                {r.people > 0 && <p className="mt-1 flex items-center gap-1.5 text-sm"><Users aria-hidden className="size-4" />{t.upTo}: {r.people}</p>}
                {r.features.length > 0 && <div className="mt-3 max-sm:hidden"><Features list={r.features} t={all.rooms} /></div>}
                {many && <button type="button" aria-expanded={unfolded} onClick={() => setShownRates(unfolded ? undefined : r.id)} className="inline-flex min-h-11 items-center gap-1.5 font-bold underline sm:mt-2 underline-offset-4">{t.offers} ({offer.rates.length})<Plus aria-hidden className={cn("size-4 transition-transform", unfolded && "rotate-45")} /></button>}</div>
              <div className="col-span-2 flex items-center justify-between gap-4 px-1 sm:col-span-1 sm:flex-col sm:items-end sm:px-0 sm:text-right">
                <div className="min-w-0">{ok ? price(offer) : <p className="max-w-44 font-medium">{offer && offer.left >= offer.beds ? t.upTo + (r.people ? `: ${r.people}` : "") : t.full}</p>}
                  {ok && offer && offer.left <= 3 && <p className="mt-1 text-sm font-bold">{t.left}: {offer.left}</p>}</div>
                {ok && <button type="button" aria-label={`${t.choose}: ${r.name}`} onClick={() => choose(r.id, r.name)} disabled={!!leaving} className={webButton("primary", "min-h-11 shrink-0 disabled:opacity-60 max-sm:ml-auto max-sm:px-5")}>{leaving === r.id ? t.opening : t.choose}</button>}
              </div>
              {unfolded && <div className="col-span-2 border-t border-noche/15 px-1 sm:col-span-3 sm:px-3"><RateRows room={r.name} offer={offer} money={money} onPick={(rate) => choose(r.id, r.name, rate)} t={t} /></div>}
            </li>);
        })}
      </ul>}
    </>
  );
}

/** Fechas, habitación y resumen. Los datos y la tarjeta los pide el motor de Cloudbeds, dentro de /checkout. */
export function BookingFlow(props: Props) {
  return <Suspense fallback={<a href={props.url} className={webButton("primary")}>{props.card.button}</a>}><Flow {...props} /></Suspense>;
}
