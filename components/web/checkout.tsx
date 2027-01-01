"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import type { WebLang } from "@/lib/data/types";
import type { WebStrings } from "@/lib/i18n/web";
import { bookingUrl, isDate } from "@/lib/web/booking";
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
    const engine = document.createElement(TAG);
    for (const [k, v] of Object.entries({ mode: "standard", "property-code": code, lang })) engine.setAttribute(k, v);
    host.replaceChildren(engine);
    const fail = () => setState((s) => (s === "ready" ? s : "stuck"));
    if (!document.querySelector(`script[src="${LOADER}"]`)) {
      const script = Object.assign(document.createElement("script"), { src: LOADER, integrity: SEAL, crossOrigin: "anonymous", onerror: fail });
      script.dataset.entry = "immersive";
      document.head.append(script);
    }
    // El motor no avisa cuando termina. Su encabezado sale solo si Cloudbeds respondió: con el dominio sin dar de alta pinta su propio error, sin encabezado.
    const look = setInterval(() => { if (engine.querySelector(".cb-header")) { setState("ready"); clearInterval(look); } }, 300), late = setTimeout(fail, PATIENCE);
    return () => { clearInterval(look); clearTimeout(late); stop(); host.replaceChildren(); };
  }, [back, code, lang, url]);
  return (
    <>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Enlace normal: el motor solo lee la dirección al cargar la página completa. */}
        <a href={links.back} className="inline-flex min-h-11 items-center gap-2 font-bold underline-offset-4 hover:underline"><ArrowLeft aria-hidden className="size-5" />{t.back}</a>
      </div>
      {state !== "ready" && <div aria-live="polite" className="mx-auto max-w-xl px-5 py-16 text-center">
        {state === "loading" ? <p className="text-lg">{t.loading}</p> : <><p className="text-lg">{t.stuck}</p><a href={links.there} className={webButton("primary", "mt-5")}>{t.finishThere}</a></>}
      </div>}
      <div ref={box} className={state === "ready" ? undefined : "h-0 overflow-hidden"} inert={state !== "ready"} />
    </>
  );
}
