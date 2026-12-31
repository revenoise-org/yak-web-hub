import type { MediaFile } from "@/lib/data/types";

/** Fotos de yakbacalar.com y del brandbook oficial, autorizadas por Mario el 2026-12-29. Viven en public/photos. */
const photo = (id: string, name: string, width: number, height: number): MediaFile => ({ id: `foto-${id}`, name, kind: "image", url: `/photos/${id}.webp`, width, height, createdAt: "2026-12-29T00:00:00.000Z" });

export const media: MediaFile[] = [
  photo("baile", "Huéspedes bailando y riendo", 1500, 1000),
  photo("mesa", "Dos amigas en la mesa", 1000, 1500),
  photo("casa", "La casa vista desde la laguna", 1500, 1125),
  photo("fiesta", "Grupo de amigas en la fiesta", 1001, 1500),
  photo("karaoke", "Huésped cantando karaoke", 1000, 1500),
  photo("lounge", "Huéspedes platicando en el lounge", 1500, 1000),
  photo("yoga", "Yoga en el muelle", 1000, 1500),
  photo("bar", "Huéspedes en la barra", 1500, 1000),
  photo("neon", "Neón de The Yak entre plantas", 1021, 1500),
  photo("talento", "Noche de talento", 370, 430),
  photo("pista", "La pista de baile", 370, 430),
  photo("muelle-clase", "Clase en el muelle", 370, 430),
  photo("cuarto-mixto", "Compartida mixta", 1200, 1600),
  photo("cuarto-femenino", "Compartida femenina", 1200, 800),
  photo("cuarto-privado", "Privada con vista", 1200, 800),
  photo("cuarto-privado-2", "Privada con luz de día", 1200, 800),
  photo("suite", "Suite Laguna", 1200, 800),
  photo("amanecer-paddle", "Paddle al amanecer", 376, 236),
];
