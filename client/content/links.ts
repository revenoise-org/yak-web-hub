import type { UsefulLink } from "@/lib/data/types";

/** Enlaces útiles con los que empieza el Hub. Todos públicos. */
export const links: UsefulLink[] = [
  { id: "l-brandbook", categoryId: "lc-brand", title: "Brandbook oficial", url: "https://yak-web-hub.vercel.app/brandbook", tags: ["logo", "diseño"] },
  { id: "l-web", categoryId: "lc-web", title: "Web actual de Yak", url: "https://yakbacalar.com", tags: ["reservas"] },
  { id: "l-cloudbeds", categoryId: "lc-ops", title: "Cloudbeds", url: "https://hotels.cloudbeds.com", tags: ["reservas", "recepción"] },
  { id: "l-metricool", categoryId: "lc-ops", title: "Metricool", url: "https://app.metricool.com", tags: ["redes"] },
];
