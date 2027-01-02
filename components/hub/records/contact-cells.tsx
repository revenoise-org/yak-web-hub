import { CopyValue } from "@/components/ui/copy";
import type { HubStrings } from "@/lib/i18n/hub";

/** Teléfono y correo de un contacto, para abrir o copiar. Los usan Contactos y Talento. */
const link = "[overflow-wrap:anywhere] underline-offset-4 hover:underline md:whitespace-nowrap";
export const phoneCell = (phone: string | undefined, t: HubStrings) => phone && <span className="inline-flex items-center gap-1 whitespace-nowrap"><a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={link}>{phone}</a><CopyValue value={phone} label={t.shell.copy} done={t.shell.copied} /></span>;
export const emailCell = (email: string | undefined, t: HubStrings) => email && <span className="inline-flex items-center gap-1"><a href={`mailto:${email}`} className={link}>{email}</a><CopyValue value={email} label={t.shell.copy} done={t.shell.copied} /></span>;
export const outLink = (url: string, text: string) => <a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{text}</a>;
/** Del enlace de Instagram solo se lee la cuenta. */
export const instagramCell = (url?: string) => url && outLink(url, `@${url.replace(/[?#].*$/, "").split("/").filter(Boolean).at(-1)?.replace(/^@/, "")}`);
