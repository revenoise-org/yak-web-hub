import type { HubLang } from "@/lib/data/types";
import type { FontId, FontUse } from "@/lib/hub/fonts";

/**
 * El cliente de este Hub: nombre, lugar, direcciones y archivos de marca.
 * Todo lo que hace a esta copia "The Yak Lake House" vive en `client/`; el resto del código sirve para cualquiera.
 * Para otro cliente, sigue `docs/nuevo-cliente.md`.
 */
export interface Client {
  name: string; short: string; hub: string; titleWord: string; site: string;
  test: { hubHost: string; web: string };
  address: { street: string; postalCode: string; city: string; region: string; regionName: string; country: string };
  place: string; timeZone: string; utcOffset: string;
  business: { type: string; checkIn: string; checkOut: string; /** La reserva no pregunta por niños. */ adultsOnly: boolean; /** Campo de Cloudbeds que pregunta cómo nos conocieron. Vacío: no hay. */ heardField: string };
  directTaxes: string[]; reportsFor: string; translation: string; adminLevel: Record<HubLang, string>; welcome: Record<HubLang, string>;
  logos: { symbol: Logo; full: Logo; icon: { svg: string; png: string } };
  filePrefix: string; areaPrefix: string;
  photos: { prefix: string; fallback: string; skip: string[] };
  fonts: Record<FontUse, FontId>;
  /** Colores y lugar de los flyers en video. */
  flyers: { colors: { paper: string; white: string; ink: string; main: string; warm: string; accent: string }; place: string };
  share: { background: string; text: string };
}
interface Logo { dark: string; light: string; width: number; height: number }

export const client: Client = {
  name: "The Yak Lake House", short: "The Yak", hub: "Yak Hub",
  /** Páginas cuyo título ya trae la marca: no se le agrega el nombre al final. */
  titleWord: "Yak",
  site: "https://yakbacalar.com",
  /** Direcciones en internet mientras no hay dominio propio (8F). */
  test: { hubHost: "yak-hub.vercel.app", web: "https://yak-web-hub.vercel.app" },
  address: { street: "Boulevard Costero de Bacalar, Manzana 2, entre Calle 24 y 26, Centro", postalCode: "77930", city: "Bacalar", region: "Q.R.", regionName: "Quintana Roo", country: "MX" },
  /** Para la imagen que sale al compartir la web. */
  place: "Bacalar, México",
  /** `utcOffset`: diferencia fija con la hora universal; donde hay horario de verano hay que calcularla. */
  timeZone: "America/Cancun", utcOffset: "-05:00",
  /** Tipo de negocio según schema.org, para buscadores. */
  business: { type: "Hostel", checkIn: "14:00", checkOut: "11:00", adultsOnly: true, heardField: "cf_Hear" },
  /** Impuestos que Cloudbeds cobra en las reservas directas, con el nombre que tienen allá (Finance → Taxes and Fees). Los demás son de otros canales. Si uno cambia de nombre, la web deja de sumar y dice "sin impuestos". */
  directTaxes: ["City Tax", "VAT"],
  /** A quién le escribe la IA los reportes. */
  reportsFor: "el equipo de The Yak Lake House, un hostal con bar, restaurante, actividades y tours frente a la laguna de Bacalar, México",
  /** Lo que la IA debe saber para traducir la web: qué es, cómo habla y qué nombres no se traducen. */
  translation: "Es The Yak Lake House, un hostal social frente a la laguna de Bacalar, México, con bar, restaurante, actividades y tours. Habla de forma cercana, sencilla y alegre, y tutea a viajeros jóvenes de todo el mundo. No traduzcas The Yak Lake House, The Yak, Yak, Bacalar, Cloudbeds ni los nombres propios de lugares.",
  /** Nombre del segundo nivel de permisos, después de Super admin. */
  adminLevel: { es: "Admin Yak", en: "Yak Admin" },
  /** Frase de bienvenida del Hub mientras no se escriba otra en Apariencia. */
  welcome: { es: "La casa junto a la laguna, por dentro", en: "The lake house, from the inside" },
  /** Archivos en `public/brand`. `dark` es el logo oscuro, para fondos claros. */
  logos: {
    symbol: { dark: "/brand/yak_isotipo_noche.svg", light: "/brand/yak_isotipo_blanco.svg", width: 1681, height: 1477 },
    full: { dark: "/brand/yak_logo-completo_noche.svg", light: "/brand/yak_logo-completo_blanco.svg", width: 1805, height: 1335 },
    icon: { svg: "/brand/yak_icono_noche.svg", png: "/brand/yak_icono_noche.png" },
  },
  /** Así empiezan los nombres de los logos en Drive y `public/brand`: `yak_submarca_bar_icono.svg`. */
  filePrefix: "yak",
  /** Va antes del nombre de cada área: "yak bar". */
  areaPrefix: "yak",
  /** Nombre de las fotos que se suben a la web: `yak-bacalar-yoga-001.webp`. No lo cambies con fotos ya publicadas. */
  photos: { prefix: "yak-bacalar", fallback: "hostal", skip: ["yak", "bacalar"] },
  /** Letras de la marca, de `lib/hub/fonts.ts`. Las de la web se cargan en `app/fonts.ts`. */
  fonts: { heading: "outfit", body: "dm-sans" },
  flyers: { colors: { paper: "#eef6f7", white: "#ffffff", ink: "#3d2c5e", main: "#74b4b6", warm: "#feddaa", accent: "#f07d5e" }, place: "The Yak Lake House, Bacalar" },
  /** Colores de la imagen para compartir: ahí no llegan los de `client/theme.css`. */
  share: { background: "#74b4b6", text: "#3d2c5e" },
};
