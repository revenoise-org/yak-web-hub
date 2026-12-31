import { client } from "@/client";
import type { WebItem, WebLang, WebPage } from "@/lib/data/types";
import type { SiteContent } from "@/lib/data/web";
import { addDays } from "./booking";
import { ADDRESS, SITE_URL } from "./config";
import { pagePath } from "./content";
import { WEB_LANGS } from "./langs";
import { webStrings } from "@/lib/i18n/web";
import { isRoomFeature } from "./house";
import { pickText } from "./localized";
import { ROOMS_PAGE, roomPath, roomsOf } from "./rooms";

export const absolute = (lang: WebLang, slug: string) => `${SITE_URL}/${lang}${pagePath(slug)}`;

export function languageAlternates(slug: string): Record<string, string> {
  // La raíz elige idioma sola; las demás páginas usan inglés como opción general.
  return { ...Object.fromEntries(WEB_LANGS.map((l) => [l, absolute(l, slug)])), "x-default": slug === "home" ? `${SITE_URL}/` : absolute("en", slug) };
}

export function pageTitle(page: WebPage, lang: WebLang) {
  const title = pickText(page.seoTitle, lang);
  return title.includes(client.titleWord) ? title : `${title} | ${client.name}`;
}

/** Datos para buscadores. No incluye reseñas: faltan reales. */
export function structuredData(page: WebPage, content: SiteContent, lang: WebLang): object[] {
  const { site } = content;
  const hostel = {
    "@context": "https://schema.org", "@type": client.business.type, "@id": `${SITE_URL}/#hostel`, name: client.name, url: absolute(lang, "home"),
    address: { "@type": "PostalAddress", streetAddress: ADDRESS.street, postalCode: ADDRESS.postalCode, addressLocality: ADDRESS.city, addressRegion: ADDRESS.regionName, addressCountry: ADDRESS.country },
    checkinTime: client.business.checkIn, checkoutTime: client.business.checkOut, hasMap: site.map, sameAs: [site.instagram, site.facebook, site.tiktok].filter(Boolean),
  };
  const out: object[] = page.slug === "home" || page.slug === "contact" ? [hostel] : [];
  for (const block of page.blocks) {
    if (block.type === "agenda") for (const { date, slots } of content.agenda?.days ?? []) for (const s of slots) {
      const endDay = s.endTime <= s.startTime ? addDays(date, 1) : date;
      out.push({
        "@context": "https://schema.org", "@type": "Event", name: pickText(s.name, lang), description: pickText(s.description, lang) || undefined,
        startDate: `${date}T${s.startTime}:00${client.utcOffset}`, endDate: `${endDay}T${s.endTime}:00${client.utcOffset}`, eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        location: { "@type": "Place", name: client.name, address: hostel.address }, organizer: { "@type": "Organization", name: client.name, url: SITE_URL },
      });
    }
    if (block.type === "rooms_list") for (const r of block.items ?? []) {
      out.push({ "@context": "https://schema.org", "@type": "HotelRoom", url: absolute(lang, roomPath(r, roomsOf(content))), name: pickText(r.texts.name, lang), description: pickText(r.texts.text, lang), containedInPlace: { "@type": client.business.type, "@id": `${SITE_URL}/#hostel`, name: client.name } });
    }
    if (block.type === "faq" && block.items?.length) {
      out.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: block.items.map((i) => ({ "@type": "Question", name: pickText(i.texts.question, lang), acceptedAnswer: { "@type": "Answer", text: pickText(i.texts.answer, lang) } })) });
    }
  }
  return out;
}

/** Datos de la página de una habitación: el cuarto y su ruta dentro del sitio. */
export function roomData(item: WebItem, content: SiteContent, lang: WebLang): object[] {
  const t = webStrings[lang], name = pickText(item.texts.name, lang), url = absolute(lang, roomPath(item, roomsOf(content)));
  const images = [item.mediaId, ...(item.mediaIds ?? [])].flatMap((id) => (id && content.media[id] ? [new URL(content.media[id].url, SITE_URL).href] : []));
  return [
    { "@context": "https://schema.org", "@type": "HotelRoom", name, description: pickText(item.texts.text, lang), url, ...(images.length && { image: images }),
      amenityFeature: (item.features ?? []).filter(isRoomFeature).map((f) => ({ "@type": "LocationFeatureSpecification", name: t.rooms.features[f], value: true })), containedInPlace: { "@type": client.business.type, "@id": `${SITE_URL}/#hostel`, name: client.name } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [[t.nav.home, absolute(lang, "home")], [t.nav.rooms, absolute(lang, ROOMS_PAGE)], [name, url]].map(([n, item], i) => ({ "@type": "ListItem", position: i + 1, name: n, item })) },
  ];
}
