/** Dibujos oficiales de las submarcas del brandbook. */
export const areaDrawings = {
  rooms: <><path d="M14 70V40M14 56h72v14M86 70V48a8 8 0 0 0-8-8H44v16" /><circle cx="28" cy="46" r="7" /><path d="M50 22c6-6 14-6 20 0" /></>,
  bar: <><path d="M30 20h40l-6 44H36zM33 36h34" /><path d="M58 20l8-12M50 64v16M38 80h24" /><circle cx="66" cy="30" r="7" /></>,
  dock: <><path d="M8 44h84M18 44v30M40 44v30M62 44v30M84 44v30" /><path d="M8 82c7 0 7-5 14-5s7 5 14 5 7-5 14-5 7 5 14 5 7-5 14-5 7 5 14 5" /><path d="M60 38l12-26 8 26" /></>,
  kitchen: <><path d="M14 46h72a36 30 0 0 1-72 0z" /><path d="M30 34c0-8 6-8 6-16M48 34c0-8 6-8 6-16M66 34c0-8 6-8 6-16" /></>,
  days: <><circle cx="34" cy="26" r="9" /><circle cx="66" cy="26" r="9" /><path d="M14 80c2-22 10-34 20-34s18 12 20 34M46 80c2-22 10-34 20-34s18 12 20 34" /></>,
  nights: <><path d="M64 14a28 28 0 1 0 22 44 24 24 0 0 1-22-44z" /><path d="M24 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" /></>,
  tours: <><circle cx="50" cy="15" r="8" /><path d="M50 27v25M6 52h88c-8 14-24 19-44 19S14 66 6 52z" /><path d="M24 24l52 20" /><path d="M24 24c-3-6-11-9-17-7 2 6 10 10 17 7zM76 44c3 6 11 9 17 7-2-6-10-10-17-7z" /><path d="M14 85c6 0 6-4 12-4s6 4 12 4 6-4 12-4 6 4 12 4 6-4 12-4 6 4 12 4" /></>,
};
export type Area = keyof typeof areaDrawings;
export const areaColors: Record<Area, string> = { rooms: "bg-arena", bar: "bg-atardecer", dock: "bg-arena", kitchen: "bg-arena", days: "bg-arena", nights: "bg-laguna", tours: "bg-atardecer" };
