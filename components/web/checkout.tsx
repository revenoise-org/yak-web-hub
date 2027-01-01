"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { findRooms } from "@/app/web/actions";
import type { WebLang } from "@/lib/data/types";
import type { WebStrings } from "@/lib/i18n/web";
import { bookingUrl, isDate } from "@/lib/web/booking";
import { findRate, isStale } from "@/lib/web/engine";
import { LOCALES } from "@/lib/web/langs";
import { nightsOf, payable } from "@/lib/web/stay";
import { webButton } from "./button";
import { onConsent, readConsent } from "./consent";

// Archivo y sello que publica Cloudbeds en su guía "Immersive Experience 2.0". Si un día cambia el archivo sin avisar, no se ejecuta y queda el enlace.
const LOADER = "https://static1.cloudbeds.com/booking-engine/latest/loader.js";
const SEAL = "sha384-hd98w88pqnDT+lRLwyII/mRmbacols+VWYZF3HKdxnIlTYO+cF38GA1/I/+V8U4a";
const TAG = "cb-immersive-experience", PATIENCE = 15_000;

/** El motor trae la medición de la casa. Sin permiso de cookies, Meta no arranca y Google no guarda nada. */
function holdTracking() {
  const w = window as unknown as Record<string, unknown>;
  w.fbq ??= Object.assign(() => {}, { loaded: true, version: "2.0", queue: [] });
  const layer = (w.beDataLayer ??= []) as unknown[];
  // Google solo entiende la lista de argumentos tal cual, no un arreglo.
  (function (...args: unknown[]) { void args; layer.push(arguments); })("consent", "default", { ad_storage: "denied", analytics_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" }); // eslint-disable-line prefer-rest-params
}

/** Al abrir, el motor mueve la página mientras todavía está vacía. Se queda arriba hasta que pinta las habitaciones o la persona la mueve. */
function stayOnTop(engine: HTMLElement): () => void {
  const signs = ["wheel", "touchstart", "pointerdown", "keydown"], until = Date.now() + PATIENCE;
  const stop = () => { clearInterval(timer); signs.forEach((s) => removeEventListener(s, stop)); };
  const timer = setInterval(() => { if (scrollY > 0) scrollTo({ top: 0, behavior: "instant" }); if (engine.querySelector(".cb-accommodation-card") || Date.now() > until) stop(); }, 100);
  signs.forEach((s) => addEventListener(s, stop, { passive: true }));
  return stop;
}

interface Chosen { /** Número de la habitación en Cloudbeds. */ type: string; name: string; night: number; /** Sin impuestos. */ total: number; tax?: number; currency: string }

/** La tarifa elegida en el paso anterior. El nombre y el precio se vuelven a pedir: de la dirección no se pinta nada. */
function useChosen() {
  const [chosen, setChosen] = useState<Chosen>();
  useEffect(() => {
    const q = new URLSearchParams(location.search), checkIn = q.get("checkin"), checkOut = q.get("checkout"), code = q.get("room_type"), plan = q.get("rate_plan");
    if (!isDate(checkIn) || !isDate(checkOut) || !code || !plan) return;
    let live = true;
    findRooms({ checkIn, checkOut, adults: q.get("adults") ?? "", children: q.get("kids") ?? "" }).then((result) => {
      const offer = result.status === "ok" ? result.rooms.find((r) => r.code === code) : undefined, rate = offer?.rates.find((r) => r.plan === plan);
      if (live && offer && rate?.name) setChosen({ type: offer.type, name: rate.name, night: rate.total / offer.beds / nightsOf({ checkIn, checkOut }), total: rate.total, tax: rate.tax, currency: offer.currency });
    }).catch(() => {});
    return () => { live = false; };
  }, []);
  return chosen;
}

/** La tarifa elegida, a la vista y marcada en la lista del motor. Solo mira nombres y precios de tarifas, nunca lo que escribe el huésped. */
function ChosenRate({ engine, lang, t }: { engine: React.RefObject<HTMLDivElement | null>; lang: WebLang; t: WebStrings["flow"] }) {
  const chosen = useChosen(), [found, setFound] = useState<{ id: string; name: string }>(), [shown, setShown] = useState(true), opened = useRef(false), dates = useRef<string>(undefined);
  const card = () => (chosen && /^\d+$/.test(chosen.type) ? engine.current?.querySelector<HTMLElement>(`.cb-accommodation-card-${chosen.type}`) : null);
  const unfold = () => { const fold = card()?.querySelector<HTMLElement>('[id^="accordion-button"]'); if (fold?.getAttribute("aria-expanded") === "false") fold.click(); };
  useEffect(() => {
    if (!chosen) return;
    // El motor vuelve a pintar su lista cuando quiere: se busca cada segundo.
    const look = () => {
      const box = card();
      // El motor no cambia la dirección al cambiar de fechas: se nota en su encabezado.
      const now = [...(engine.current?.querySelectorAll('[data-testid^="header-search-panel-date-picker-"][data-testid$="-input"]') ?? [])].map((d) => d.textContent).join("|");
      if (box) dates.current ??= now;
      // Fuera de la lista de habitaciones (datos, tarjeta) o con otras fechas, el aviso estorba.
      setShown(!!box && dates.current === now);
      if (!box) return;
      const list = [...box.querySelectorAll<HTMLElement>('[data-testid^="rate-plan-"].cb-rate-plan')].map((r) => ({ id: r.dataset.testid!, name: r.querySelector(".cb-rate-plan-title-text")?.textContent ?? "", price: r.querySelector(".cb-rate-plan-price")?.textContent ?? "" }));
      const rate = findRate(list, chosen);
      setFound((old) => (old?.id === rate?.id && old?.name === rate?.name ? old : rate && { id: rate.id, name: rate.name }));
      if (rate && !opened.current) { opened.current = true; unfold(); }
    };
    look();
    const timer = setInterval(look, 1000);
    return () => clearInterval(timer);
  }); // eslint-disable-line react-hooks/exhaustive-deps
  if (!chosen || !shown) return null;
  const money = (n: number) => new Intl.NumberFormat(LOCALES[lang], { style: "currency", currency: chosen.currency, currencyDisplay: "code" }).format(n);
  return (
    <div className="mx-auto max-w-7xl px-4 pb-3 sm:px-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-agua px-4 py-3">
        <p className="min-w-0 flex-1 basis-60 break-words">{found ? `${t.rate}:` : t.pickRate} <strong>{found?.name || chosen.name}</strong><span className="block text-sm">{chosen.tax === undefined ? t.totalOut : t.total}: <strong>{money(payable(chosen))}</strong>{!!chosen.tax && <span className="block">{t.subtotal} {money(chosen.total)} + {t.taxes} {money(chosen.tax)}</span>}</span></p>
        {found && <button type="button" className={webButton("line", "min-h-11 px-4")} onClick={() => { unfold(); engine.current?.querySelector(`[data-testid="${found.id}"]`)?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }}>{t.seeRate}</button>}
      </div>
      {/* Con una regla y no con una clase: el motor borraría la clase al volver a pintar. */}
      {found && /^rate-plan-[\d-]+$/.test(found.id) && <style>{`[data-testid="${found.id}"]{outline:3px solid var(--color-laguna);outline-offset:-3px;border-radius:14px}`}</style>}
    </div>
  );
}

/** El motor recuerda unos minutos lo agregado en otra visita. Se avisa solo si ya estaba al abrir. */
function Leftover({ engine, t }: { engine: React.RefObject<HTMLDivElement | null>; t: WebStrings["flow"] }) {
  const [left, setLeft] = useState(false);
  useEffect(() => {
    let checked = false;
    const look = () => {
      const box = engine.current;
      // Antes de pintar las habitaciones, el resumen todavía no dice si está vacío.
      if (!box?.querySelector(".cb-accommodation-card")) return;
      const cart = box.querySelector(".cb-shopping-cart"), has = !!box.querySelector('[data-testid="shopping-cart-summary"]') || (!!cart && !cart.querySelector('[data-testid="shopping-cart-card-empty"]'));
      if (!checked) { checked = true; setLeft(has); } else if (!has) setLeft(false);
      if (!has) clearInterval(timer);
    };
    const timer = setInterval(look, 700);
    return () => clearInterval(timer);
  }, [engine]);
  return left ? <p role="status" className="mx-auto max-w-7xl px-4 pb-3 sm:px-6"><span className="block rounded-2xl bg-arena px-4 py-3">{t.leftover}</span></p> : null;
}

/** El último paso: el motor de Cloudbeds dentro de la página. Los datos y la tarjeta los recibe solo Cloudbeds; aquí no se leen ni se guardan. */
export function Checkout({ code, url, lang, back, t }: { code: string; url: string; lang: WebLang; /** Página de habitaciones. */ back: string; t: WebStrings["flow"] }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "stuck">("loading");
  const [links, setLinks] = useState({ back, there: url });
  useEffect(() => {
    const host = box.current!, q = new URLSearchParams(location.search), checkIn = q.get("checkin"), checkOut = q.get("checkout");
    if (isDate(checkIn) && isDate(checkOut)) {
      const adults = Number(q.get("adults")) || 1, children = Number(q.get("kids")) || 0;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- la dirección solo se conoce en el navegador
      setLinks({ back: `${back}?${new URLSearchParams({ checkin: checkIn, checkout: checkOut, adults: String(adults), children: String(children) })}`, there: bookingUrl(url, { checkIn, checkOut }, { adults, children, code: q.get("room_type") ?? undefined }) });
    }
    if (readConsent() !== "yes") holdTracking();
    // Al aceptar se vuelve a cargar, para que la medición arranque completa. Cloudbeds conserva lo avanzado.
    const stop = onConsent(() => { if (readConsent() === "yes") location.reload(); });
    try { for (const k of Object.keys(sessionStorage)) if (/^\d+$/.test(k) && isStale(sessionStorage.getItem(k), Date.now())) sessionStorage.removeItem(k); } catch { /* Sin memoria del navegador no hay nada vencido. */ }
    const engine = document.createElement(TAG);
    for (const [k, v] of Object.entries({ mode: "standard", "property-code": code, lang })) engine.setAttribute(k, v);
    host.replaceChildren(engine);
    const release = stayOnTop(engine);
    const fail = () => setState((s) => (s === "ready" ? s : "stuck"));
    if (!document.querySelector(`script[src="${LOADER}"]`)) {
      const script = Object.assign(document.createElement("script"), { src: LOADER, integrity: SEAL, crossOrigin: "anonymous", onerror: fail });
      script.dataset.entry = "immersive";
      document.head.append(script);
    }
    // El motor no avisa cuando termina. Su encabezado sale solo si Cloudbeds respondió: con el dominio sin dar de alta pinta su propio error, sin encabezado.
    const look = setInterval(() => { if (engine.querySelector(".cb-header")) { setState("ready"); clearInterval(look); } }, 300), late = setTimeout(fail, PATIENCE);
    return () => { clearInterval(look); clearTimeout(late); release(); stop(); host.replaceChildren(); };
  }, [back, code, lang, url]);
  return (
    <>
      {/* El motor crece mucho de golpe: sin esto el navegador sigue al pie de la página y la persona termina hasta abajo. */}
      <style>{"body{overflow-anchor:none}"}</style>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Enlace normal: el motor solo lee la dirección al cargar la página completa. */}
        <a href={links.back} className="inline-flex min-h-11 items-center gap-2 font-bold underline-offset-4 hover:underline"><ArrowLeft aria-hidden className="size-5" />{t.back}</a>
      </div>
      {state !== "ready" && <div aria-live="polite" className="mx-auto max-w-xl px-5 py-16 text-center">
        {state === "loading" ? <p className="text-lg">{t.loading}</p> : <><p className="text-lg">{t.stuck}</p><a href={links.there} className={webButton("primary", "mt-5")}>{t.finishThere}</a></>}
      </div>}
      {state === "ready" && <><Leftover engine={box} t={t} /><ChosenRate engine={box} lang={lang} t={t} /></>}
      <div ref={box} className={state === "ready" ? undefined : "h-0 overflow-hidden"} inert={state !== "ready"} />
    </>
  );
}
