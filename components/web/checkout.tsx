"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Plus } from "lucide-react";
import { findRooms } from "@/app/web/actions";
import type { WebLang } from "@/lib/data/types";
import type { WebStrings } from "@/lib/i18n/web";
import { bookingUrl, isDate } from "@/lib/web/booking";
import { findRate, isStale } from "@/lib/web/engine";
import { LOCALES } from "@/lib/web/langs";
import { nightsOf, payable } from "@/lib/web/stay";
import { track } from "@/lib/web/track";
import { Steps } from "./booking-steps";
import { webButton } from "./button";
import { HeardList } from "./heard-list";
import { onConsent, readConsent } from "./consent";
import { guestForm, passRoom, ratesIn, roomCard, unfold, type Pick } from "./engine-pass";

// Archivo y sello que publica Cloudbeds en su guía "Immersive Experience 2.0". Si un día cambia el archivo sin avisar, no se ejecuta y queda el enlace.
const LOADER = "https://static1.cloudbeds.com/booking-engine/latest/loader.js";
const SEAL = "sha384-hd98w88pqnDT+lRLwyII/mRmbacols+VWYZF3HKdxnIlTYO+cF38GA1/I/+V8U4a";
const TAG = "cb-immersive-experience", PATIENCE = 15_000, PICKED = "booking-pick";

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

interface Chosen extends Pick { item: string; /** Nombre en Cloudbeds, si no tiene ficha en la web. */ room?: string; /** Sin impuestos. */ total: number; tax?: number; currency: string; terms?: string }

/** Lo elegido en el paso anterior. El nombre y el precio se vuelven a pedir: de la dirección no se pinta nada. `null`: no hay nada elegido. */
function useChosen() {
  const [chosen, setChosen] = useState<Chosen | null>();
  useEffect(() => {
    const q = new URLSearchParams(location.search), checkIn = q.get("checkin"), checkOut = q.get("checkout"), code = q.get("room_type"), plan = q.get("rate_plan");
    let live = true;
    const ask = isDate(checkIn) && isDate(checkOut) && code ? findRooms({ checkIn, checkOut, adults: q.get("adults") ?? "", children: q.get("kids") ?? "" }) : Promise.resolve(null);
    ask.then((result) => {
      const offer = result?.status === "ok" ? result.rooms.find((r) => r.code === code) : undefined, rate = offer?.rates.find((r) => (r.plan ?? "") === (plan ?? ""));
      if (!live) return;
      if (!offer || !rate || !isDate(checkIn) || !isDate(checkOut)) return setChosen(null);
      const people = Math.max(1, (Number(q.get("adults")) || 1) + (Number(q.get("kids")) || 0));
      setChosen({ type: offer.type, item: offer.item, room: offer.name, name: rate.name, night: rate.total / offer.beds / nightsOf({ checkIn, checkOut }), shared: offer.shared, people, pay: rate.tax === undefined ? undefined : payable(rate), total: rate.total, tax: rate.tax, currency: offer.currency, terms: result?.status === "ok" ? result.terms : undefined });
    }).catch(() => { if (live) setChosen(null); });
    return () => { live = false; };
  }, []);
  return chosen;
}

/** Cuando el motor muestra su lista: la tarifa elegida, a la vista y marcada. Solo mira nombres y precios de tarifas, nunca lo que escribe el huésped. */
function ChosenRate({ engine, chosen, lang, t }: { engine: React.RefObject<HTMLDivElement | null>; chosen: Chosen; lang: WebLang; t: WebStrings["flow"] }) {
  const [found, setFound] = useState<{ id: string; name: string }>(), [shown, setShown] = useState(false), opened = useRef(false), dates = useRef<string>(undefined);
  useEffect(() => {
    // El motor vuelve a pintar su lista cuando quiere: se busca cada segundo.
    const look = () => {
      const box = roomCard(engine.current, chosen.type);
      // El motor no cambia la dirección al cambiar de fechas: se nota en su encabezado.
      const now = [...(engine.current?.querySelectorAll('[data-testid^="header-search-panel-date-picker-"][data-testid$="-input"]') ?? [])].map((d) => d.textContent).join("|");
      if (box) dates.current ??= now;
      // Fuera de la lista de habitaciones (datos, tarjeta) o con otras fechas, el aviso estorba.
      setShown(!!box && dates.current === now);
      if (!box) return;
      const rate = findRate(ratesIn(box), chosen);
      setFound((old) => (old?.id === rate?.id && old?.name === rate?.name ? old : rate && { id: rate.id, name: rate.name }));
      if (rate && !opened.current) { opened.current = true; unfold(box); }
    };
    look();
    const timer = setInterval(look, 1000);
    return () => clearInterval(timer);
  }, [chosen, engine]);
  if (!shown || !chosen.name) return null;
  const money = (n: number) => new Intl.NumberFormat(LOCALES[lang], { style: "currency", currency: chosen.currency, currencyDisplay: "code" }).format(n);
  return (
    <div className="mx-auto max-w-7xl px-4 pb-3 sm:px-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-agua px-4 py-3">
        <p className="min-w-0 flex-1 basis-60 break-words">{found ? `${t.rate}:` : t.pickRate} <strong>{found?.name || chosen.name}</strong><span className="block text-sm">{chosen.tax === undefined ? t.totalOut : t.total}: <strong>{money(payable(chosen))}</strong>{!!chosen.tax && <span className="block">{t.subtotal} {money(chosen.total)} + {t.taxes} {money(chosen.tax)}</span>}</span></p>
        {found && <button type="button" className={webButton("line", "min-h-11 px-4")} onClick={() => { unfold(roomCard(engine.current, chosen.type)); engine.current?.querySelector(`[data-testid="${found.id}"]`)?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }}>{t.seeRate}</button>}
      </div>
      {/* Con una regla y no con una clase: el motor borraría la clase al volver a pintar. */}
      {found && /^rate-plan-[\d-]+$/.test(found.id) && <style>{`[data-testid="${found.id}"]{outline:3px solid var(--color-laguna);outline-offset:-3px;border-radius:14px}`}</style>}
    </div>
  );
}

/** Arriba de los datos del huésped: qué eligió, cómo cambiarlo y las condiciones. El total lo enseña el motor justo debajo. Solo ahí: ya con la reserva hecha, "cambiar" confundiría. */
function Picked({ engine, chosen, name, back, rules, t: all }: { engine: React.RefObject<HTMLDivElement | null>; chosen: Chosen; name: string; back: string; rules: string; t: WebStrings }) {
  const t = all.flow, [shown, setShown] = useState(true);
  useEffect(() => { const timer = setInterval(() => setShown(!!engine.current && !!guestForm(engine.current)), 500); return () => clearInterval(timer); }, [chosen, engine]);
  if (!shown) return null;
  return (
    <div className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
      <Steps now={2} t={t} />
      <div className="mt-4 rounded-2xl bg-agua px-4 py-3">
        <div className="flex items-center justify-between gap-4"><p className="min-w-0 break-words"><strong>{name}</strong><span className="block text-sm">{[chosen.name, chosen.shared && chosen.people > 1 ? `${chosen.people} × ${t.bed}` : `${t.adults}: ${chosen.people}`].filter(Boolean).join(" · ")}</span></p>
          <a href={back} className="inline-flex min-h-11 shrink-0 items-center font-bold underline underline-offset-4">{t.change}</a></div>
        <details className="group border-t border-noche/15"><summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm font-bold [&::-webkit-details-marker]:hidden">{t.cancel}<Plus aria-hidden className="size-5 transition-transform group-open:rotate-45" /></summary>
          <div className="max-w-prose pb-3 text-sm"><p className="whitespace-pre-line text-pretty">{t.cancelText}</p>{chosen.terms && <p className="mt-3 leading-relaxed break-words whitespace-pre-line">{chosen.terms}</p>}
            <a href={rules} target="_blank" rel="noopener" className="mt-1 inline-flex min-h-11 items-center font-medium underline underline-offset-4">{all.nav.rules}</a></div></details>
      </div>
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
export function Checkout({ code, url, lang, back, rules, names, t: all }: { /** Nombre de cada ficha de la web. */ names: Record<string, string>; /** Página del reglamento. */ rules: string; code: string; url: string; lang: WebLang; /** Página de habitaciones. */ back: string; t: WebStrings }) {
  const t = all.flow, box = useRef<HTMLDivElement>(null), chosen = useChosen();
  const [state, setState] = useState<"loading" | "ready" | "stuck">("loading");
  /** Ya no se está llevando al motor: se llegó a los datos, o toca elegir en su lista. */
  const [passed, setPassed] = useState<"form" | "list">();
  const show = state === "ready" && !!passed;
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
    // Con otra elección se empieza de cero: el motor sumaría la habitación nueva a la anterior. Al recargar la misma, se conserva lo avanzado.
    try {
      const other = !!q.get("room_type") && sessionStorage.getItem(PICKED) !== location.search;
      for (const k of Object.keys(sessionStorage)) if (/^\d+$/.test(k) && (other || isStale(sessionStorage.getItem(k), Date.now()))) sessionStorage.removeItem(k);
      sessionStorage.setItem(PICKED, location.search);
    } catch { /* Sin memoria del navegador no hay nada vencido. */ }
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
  useEffect(() => {
    if (state !== "ready" || chosen === undefined) return;
    const stop = new AbortController(), engine = box.current!;
    (chosen ? passRoom(engine, chosen, stop.signal).catch(() => false) : Promise.resolve(false)).then((ok) => { if (stop.signal.aborted) return; setPassed(ok ? "form" : "list"); scrollTo({ top: 0, behavior: "instant" }); });
    return () => stop.abort();
  }, [state, chosen]);
  // Llegó a sus datos, sola o con la lista del motor: se mide una vez.
  useEffect(() => {
    if (!passed) return;
    const timer = setInterval(() => {
      if (!guestForm(box.current!)) return;
      clearInterval(timer);
      track("begin_checkout", chosen ? { content_name: names[chosen.item] ?? chosen.room ?? "", value: String(payable(chosen)), currency: chosen.currency } : {});
    }, 500);
    return () => clearInterval(timer);
  }, [passed, chosen, names]);
  // La tarjeta va en un marco de Cloudbeds y su letra chica no se puede cambiar: se le pide al iPhone que no acerque solo.
  // Únicamente ahí (-webkit-touch-callout es suyo): en él los dedos siguen acercando; en Android esto lo impediría.
  useEffect(() => {
    const view = document.querySelector<HTMLMetaElement>('meta[name="viewport"]'), was = view?.content;
    if (!view || !was || !CSS.supports("-webkit-touch-callout", "none")) return;
    view.content = `${was}, maximum-scale=1`;
    return () => { view.content = was; };
  }, []);
  return (
    <>
      {/* Mientras se lleva al motor, sus ventanas no se ven. */}
      {state === "ready" && !passed && <style>{".chakra-portal{visibility:hidden!important}"}</style>}
      {/* El motor crece mucho de golpe: sin esto el navegador sigue al pie de la página y la persona termina hasta abajo. */}
      <style>{"body{overflow-anchor:none}"}</style>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Enlace normal: el motor solo lee la dirección al cargar la página completa. */}
        <a href={links.back} className="inline-flex min-h-11 items-center gap-2 font-bold underline-offset-4 hover:underline"><ArrowLeft aria-hidden className="size-5" />{t.back}</a>
      </div>
      {!show && chosen && state !== "stuck" && <div className="mx-auto max-w-7xl px-4 sm:px-6"><Steps now={2} t={t} /></div>}
      {!show && <div aria-live="polite" className="mx-auto min-h-[60svh] max-w-xl px-5 py-16 text-center">
        {state !== "stuck" ? <p className="text-lg">{chosen ? t.preparing : t.loading}</p> : <><p className="text-lg">{t.stuck}</p><a href={links.there} className={webButton("primary", "mt-5")}>{t.finishThere}</a></>}
      </div>}
      {show && passed === "list" && <Leftover engine={box} t={t} />}
      {show && chosen && <>{passed === "form" && <Picked engine={box} chosen={chosen} name={names[chosen.item] ?? chosen.room ?? ""} back={links.back} rules={rules} t={all} />}<ChosenRate engine={box} chosen={chosen} lang={lang} t={t} /></>}
      {state === "ready" && <HeardList engine={box} t={t} />}
      <div ref={box} className={show ? undefined : "h-0 overflow-hidden"} inert={!show} />
    </>
  );
}
