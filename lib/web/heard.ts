import type { WebStrings } from "@/lib/i18n/web";

/** Cómo nos conocieron. El valor es lo que se guarda en Cloudbeds: igual en todos los idiomas y sin cambiarlo, para que los reportes sumen bien. */
export const heardOptions = (t: WebStrings["flow"]): { value: string; text: string }[] => [
  ...["Instagram", "Facebook", "Tiktok", "Google"].map((v) => ({ value: v, text: v === "Tiktok" ? "TikTok" : v })),
  { value: "Recommendation", text: t.heardFriend }, { value: "Online Travel Agency", text: t.heardOnline }, { value: "Traditional Travel Agency", text: t.heardAgency },
  { value: "Trip Advisor", text: "Tripadvisor" }, { value: "AI", text: t.heardAi },
];
