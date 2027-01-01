/** Redes y perfiles que se pueden poner en la web, en el orden en que salen. */
export const SOCIALS = [
  { id: "instagram", name: "Instagram" }, { id: "facebook", name: "Facebook" }, { id: "tiktok", name: "TikTok" },
  { id: "youtube", name: "YouTube" }, { id: "tripadvisor", name: "Tripadvisor" }, { id: "google", name: "Google" },
] as const;

/** Las que tienen enlace. */
export const socialLinks = (site: Record<string, string>) => SOCIALS.flatMap(({ id, name }) => (site[id] ? [{ name, url: site[id] }] : []));

export const isPhone = (v: string) => v.replace(/\D/g, "").length >= 7 && /^[\d\s()+.-]+$/.test(v);
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
