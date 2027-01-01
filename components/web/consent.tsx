"use client";

import { useEffect, useSyncExternalStore } from "react";
import Script from "next/script";
import type { WebStrings } from "@/lib/i18n/web";
import type { TrackingIds } from "@/lib/web/tracking";
import { webButton } from "./button";

const KEY = "yak_consent", EVENT = "yak-consent";

export function readConsent() {
  try { return localStorage.getItem(KEY) ?? "ask"; } catch { return "no"; }
}
function save(value: "yes" | "no" | null) {
  const before = readConsent();
  try { if (value) localStorage.setItem(KEY, value); else localStorage.removeItem(KEY); } catch { /* navegador sin almacenamiento */ }
  // Al retirar el permiso se recarga, para que lo ya encendido se apague.
  if (before === "yes" && value !== "yes") location.reload();
  window.dispatchEvent(new Event(EVENT));
}
export const onConsent = (cb: () => void) => { window.addEventListener(EVENT, cb); return () => window.removeEventListener(EVENT, cb); };

/** Los códigos de cada plataforma. Los identificadores llegan ya revisados del servidor (lib/web/tracking.ts). */
function Tags({ ids }: { ids: TrackingIds }) {
  useEffect(() => { window.webTracking = ids; }, [ids]);
  const { ga4, gtm, ads, meta, tiktok } = ids, google = ga4 ?? ads;
  return (
    <>
      {google && <><Script src={`https://www.googletagmanager.com/gtag/js?id=${google}`} />
        <Script id="gtag">{`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());${[ga4, ads].filter(Boolean).map((id) => `gtag('config','${id}');`).join("")}`}</Script></>}
      {gtm && <Script id="gtm">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f)})(window,document,'script','dataLayer','${gtm}')`}</Script>}
      {meta && <Script id="meta-pixel">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${meta}');fbq('track','PageView')`}</Script>}
      {tiktok && <Script id="tiktok-pixel">{`!function(w,d,t){w.TiktokAnalyticsObject=t;var q=w[t]=w[t]||[];q.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];q.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<q.methods.length;i++)q.setAndDefer(q,q.methods[i]);q.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";q._i=q._i||{};q._i[e]=[];q._i[e]._u=r;q._t=q._t||{};q._t[e]=+new Date;q._o=q._o||{};q._o[e]=n||{};var o=d.createElement("script");o.async=!0;o.src=r+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};q.load('${tiktok}');q.page()}(window,document,'ttq')`}</Script>}
    </>
  );
}

/** Nada de medición se carga hasta que la persona acepta. */
export function Consent({ t, ids }: { t: WebStrings["consent"]; ids: TrackingIds }) {
  const choice = useSyncExternalStore(onConsent, readConsent, () => "server");
  return (
    <>
      {choice === "yes" && <Tags ids={ids} />}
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
  return <button onClick={() => save(null)} className="py-2 text-left underline-offset-4 hover:underline">{label}</button>;
}
