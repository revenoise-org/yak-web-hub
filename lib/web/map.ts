import { HOME, MAP_SIZE } from "@/client/map";
import type { WebBlock, WebLang } from "@/lib/data/types";
import { pickText } from "./localized";

/** Puntos del mapa de la web. Las coordenadas son las del dibujo de `client/map.ts`. */
export const POINT_KINDS = ["sight", "restaurant", "bar"] as const;
export type PointKind = (typeof POINT_KINDS)[number];
export interface MapPoint { id: string; name: string; kind: PointKind; x: number; y: number; /** El nombre va a la izquierda del punto. */ left: boolean }

export const pointKind = (v: unknown): PointKind => POINT_KINDS.find((k) => k === v) ?? "sight";
/** Un lugar dentro del dibujo, con un decimal. `null`: no sirve. */
export function mapCoord(v: unknown): number | null {
  const n = typeof v === "number" || (typeof v === "string" && v.trim()) ? Number(v) : NaN;
  return n >= 0 && n <= MAP_SIZE ? Math.round(n * 10) / 10 : null;
}
export const homeOf = (map?: WebBlock) => ({ x: mapCoord(map?.facts?.homeX) ?? HOME.x, y: mapCoord(map?.facts?.homeY) ?? HOME.y });
/** Lo que se dibuja, en un idioma. */
export const pointsOf = (map: WebBlock | undefined, lang: WebLang): MapPoint[] => (map?.items ?? []).filter((i) => i.visible).flatMap((i) => {
  const x = mapCoord(i.plain.x), y = mapCoord(i.plain.y), name = pickText(i.texts.name, lang);
  return x === null || y === null || !name ? [] : [{ id: i.id, name, kind: pointKind(i.plain.kind), x, y, left: i.plain.side === "left" }];
});
