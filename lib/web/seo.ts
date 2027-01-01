import { client } from "@/client";
import type { WebItem, WebLang, WebPage } from "@/lib/data/types";
import type { SiteContent } from "@/lib/data/web";
import { readGeo } from "./business";
import { addDays } from "./booking";
import { ADDRESS, brandTitle, SITE_URL } from "./config";
import { WEB_LANGS } from "./langs";
import { webStrings } from "@/lib/i18n/web";
import { isRoomFeature } from "./house";
import { pickText } from "./localized";
import type { PageSlug } from "./content";
import { webPath } from "./paths";
import { BLOG_PAGE, postPath } from "./posts";
import { ROOMS_PAGE, roomPath, roomsOf } from "./rooms";
import { socialLinks } from "./social";

export const absolute = (lang: WebLang, slug: string) => `${SITE_URL}/${lang}${webPath(lang, slug)}`;
/** Una página, o su dirección según el idioma (las habitaciones cambian de nombre). */
export type Place = string | ((lang: WebLang) => string);
const at = (place: Place, lang: WebLang) => absolute(lang, typeof place === "string" ? place : place(lang));

export function languageAlternates(slug: Place): Record<string, string> {
  // La raíz elige idioma sola; las demás páginas usan inglés como opción general.
  return { ...Object.fromEntries(WEB_LANGS.map((l) => [l, at(slug, l)])), "x-default": slug === "home" ? `${SITE_URL}/` : at(slug, "en") };
}

/** Título y descripción para buscadores. Una habitación usa los suyos o, si no tiene en ese idioma, su nombre, con el lugar, y su texto. */
export function seoTexts(page: Pick<WebPage, "seoTitle" | "seoDescription">, lang: WebLang, room?: Pick<WebItem, "texts">, brand?: string, place?: string) {
  if (!room) return { title: brandTitle(pickText(page.seoTitle, lang), brand), description: pickText(page.seoDescription, lang) };
  const own = (k: string) => room.texts[k]?.values[lang]?.trim();
  return { title: brandTitle(own("seoTitle") || [pickText(room.texts.name, lang), place].filter(Boolean).join(", "), brand), description: own("seoDescription") || pickText(room.texts.text, lang) };
}

/** La ruta de una página dentro del sitio: nombre y dirección de cada paso. */
const trail = (steps: string[][]) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: steps.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) });

/** El negocio, como se llenó en Configuración de la web. */
const placeOf = (site: Record<string, string>) => ({ "@type": site.businessType || client.business.type, "@id": `${SITE_URL}/#hostel`, name: site.businessName || client.name });

/** Datos para buscadores e inteligencias artificiales. No incluye reseñas: faltan reales. */
export function structuredData(page: WebPage, content: SiteContent, lang: WebLang): object[] {
  const { site } = content, photo = page.seoImage ?? content.shareImage ?? page.blocks[0]?.media.image, name = site.businessName || client.name, geo = readGeo(site.geo);
  const hostel = {
    "@context": "https://schema.org", ...placeOf(site), priceRange: site.priceRange || undefined, geo: geo ? { "@type": "GeoCoordinates", ...geo } : undefined, url: absolute(lang, "home"), description: pickText(page.slug === "home" ? page.seoDescription : undefined, lang) || undefined,
    image: photo && content.media[photo] ? new URL(content.media[photo].url, SITE_URL).href : undefined, logo: `${SITE_URL}${client.logos.icon.png}`, currenciesAccepted: "MXN, USD, EUR",
    amenityFeature: content.services.filter((s) => s.visible).map((s) => ({ "@type": "LocationFeatureSpecification", name: pickText(s.texts.name, lang), value: true })),
    address: { "@type": "PostalAddress", streetAddress: site.street, postalCode: site.postalCode, addressLocality: site.city, addressRegion: site.region, addressCountry: ADDRESS.country },
    checkinTime: site.checkIn || undefined, checkoutTime: site.checkOut || undefined, hasMap: site.map, telephone: site.phone || undefined, email: site.email || undefined, sameAs: socialLinks(site).map((s) => s.url),
  };
  const out: object[] = page.slug === "home" || page.slug === "contact" ? [hostel] : [];
  if (page.slug === "home") out.push({ "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name, inLanguage: lang, publisher: { "@id": hostel["@id"] } });
  else out.push(trail([[webStrings[lang].nav.home, absolute(lang, "home")], [webStrings[lang].nav[page.slug as PageSlug], absolute(lang, page.slug)]]));
  for (const block of page.blocks) {
    if (block.type === "agenda") for (const { date, slots } of content.agenda?.days ?? []) for (const s of slots) {
      const endDay = s.endTime <= s.startTime ? addDays(date, 1) : date;
      out.push({
        "@context": "https://schema.org", "@type": "Event", name: pickText(s.name, lang), description: pickText(s.description, lang) || undefined,
        startDate: `${date}T${s.startTime}:00${client.utcOffset}`, endDate: `${endDay}T${s.endTime}:00${client.utcOffset}`, eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        location: { "@type": "Place", name, address: hostel.address }, organizer: { "@type": "Organization", name, url: SITE_URL },
      });
    }
    if (block.type === "rooms_list") for (const r of block.items ?? []) {
      out.push({ "@context": "https://schema.org", "@type": "HotelRoom", url: absolute(lang, roomPath(r, roomsOf(content), lang)), name: pickText(r.texts.name, lang), description: pickText(r.texts.text, lang), containedInPlace: placeOf(site) });
    }
    if (block.type === "tours_list") for (const r of block.items ?? []) {
      out.push({ "@context": "https://schema.org", "@type": "TouristTrip", name: pickText(r.texts.name, lang), description: pickText(r.texts.text, lang), url: absolute(lang, page.slug), provider: placeOf(site), ...(r.price && { offers: { "@type": "Offer", price: r.price, priceCurrency: "MXN", url: absolute(lang, page.slug) } }) });
    }
    if (block.type === "menu") out.push({ "@context": "https://schema.org", "@type": "Restaurant", "@id": `${SITE_URL}/#restaurant`, name, url: absolute(lang, page.slug), address: hostel.address, hasMenu: block.links.menu || undefined, telephone: hostel.telephone, containedInPlace: placeOf(site) });
    // Solo en su página: Google pide no repetir las mismas preguntas en varias.
    if (block.type === "faq_list") {
      out.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [...content.lists.faq.flatMap((b) => b.items ?? []), ...(block.items ?? [])].map((i) => ({ "@type": "Question", name: pickText(i.texts.question, lang), acceptedAnswer: { "@type": "Answer", text: pickText(i.texts.answer, lang) } })) });
    }
  }
  return out;
}

/** Datos de la página de una habitación: el cuarto y su ruta dentro del sitio. */
export function roomData(item: WebItem, content: SiteContent, lang: WebLang): object[] {
  const t = webStrings[lang], name = pickText(item.texts.name, lang), url = absolute(lang, roomPath(item, roomsOf(content), lang));
  const images = [item.mediaId, ...(item.mediaIds ?? [])].flatMap((id) => (id && content.media[id] ? [new URL(content.media[id].url, SITE_URL).href] : []));
  return [
    { "@context": "https://schema.org", "@type": "HotelRoom", name, description: pickText(item.texts.text, lang), url, ...(images.length && { image: images }),
      amenityFeature: (item.features ?? []).filter(isRoomFeature).map((f) => ({ "@type": "LocationFeatureSpecification", name: t.rooms.features[f], value: true })), containedInPlace: placeOf(content.site) },
    trail([[t.nav.home, absolute(lang, "home")], [t.nav.rooms, absolute(lang, ROOMS_PAGE)], [name, url]]),
  ];
}

/** Datos de una entrada del blog. */
export function postData(item: WebItem, content: SiteContent, lang: WebLang): object[] {
  const t = webStrings[lang], name = pickText(item.texts.name, lang), url = absolute(lang, postPath(item)), photo = item.mediaId && content.media[item.mediaId], publisher = placeOf(content.site);
  return [
    { "@context": "https://schema.org", "@type": "BlogPosting", headline: name, description: pickText(item.texts.text, lang) || undefined, url, mainEntityOfPage: url, inLanguage: lang, datePublished: item.plain.date || undefined,
      ...(photo && { image: new URL(photo.url, SITE_URL).href }), author: item.plain.author ? { "@type": "Person", name: item.plain.author } : publisher, publisher },
    trail([[t.nav.home, absolute(lang, "home")], [t.nav.blog, absolute(lang, BLOG_PAGE)], [name, url]]),
  ];
}
