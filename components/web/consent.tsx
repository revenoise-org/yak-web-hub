"use client";

import { useSyncExternalStore } from "react";
import Script from "next/script";
import type { WebStrings } from "@/lib/i18n/web";
import { webButton } from "./button";

const KEY = "yak_consent", EVENT = "yak-consent";
const GA4 = process.env.NEXT_PUBLIC_GA4_ID, PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;

function read() {
  try { return localStorage.getItem(KEY) ?? "ask"; } catch { return "no"; }
}
function save(value: "yes" | "no" | null) {
  const before = read();
  try { if (value) localStorage.setItem(KEY, value); else localStorage.removeItem(KEY); } catch { /* navegador sin almacenamiento */ }
  // Al retirar el permiso se recarga, para que lo ya encendido se apague.
  if (before === "yes" && value !== "yes") location.reload();
  window.dispatchEvent(new Event(EVENT));
}
const subscribe = (cb: () => void) => { window.addEventListener(EVENT, cb); return () => window.removeEventListener(EVENT, cb); };

/** Nada de medición se carga hasta que la persona acepta. */
export function Consent({ t }: { t: WebStrings["consent"] }) {
  const choice = useSyncExternalStore(subscribe, read, () => "server");
  return (
    <>
      {choice === "yes" && GA4 && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA4}`} />
          <Script id="ga4">{`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${GA4}')`}</Script>
        </>
      )}
      {choice === "yes" && PIXEL && (
        <Script id="meta-pixel">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL}');fbq('track','PageView')`}</Script>
      )}
      {choice === "ask" && (
        <section aria-label={t.label} className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-4xl items-center gap-5 rounded-xl bg-espuma p-3 text-noche shadow-xl ring-1 ring-noche/15 sm:flex">
          <p className="text-sm text-pretty">{t.text}</p>
          <div className="mt-3 grid shrink-0 grid-cols-2 gap-3 sm:mt-0">
            <button onClick={() => save("no")} className={webButton("line")}>{t.reject}</button>
            <button onClick={() => save("yes")} className={webButton("line")}>{t.accept}</button>
          </div>
        </section>
      )}
    </>
  );
}

export function ConsentSettings({ label }: { label: string }) {
  return <button onClick={() => save(null)} className="py-1.5 text-left underline-offset-4 hover:underline">{label}</button>;
}
