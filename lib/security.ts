/** Candados del navegador. Estos van en todas las respuestas (`next.config.ts`). */
export const BASE_HEADERS = [
  // Siempre con conexión cifrada. Sin "includeSubDomains": hay subdominios de otros servicios.
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  // Un archivo nunca se ejecuta como otra cosa de la que dice ser.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Nadie puede meter la web ni el Hub dentro de otra página para engañar con los clics.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // A otros sitios no les llega la página exacta de donde viene la persona.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), usb=(), bluetooth=(), serial=(), midi=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

const join = (rules: Record<string, string>) => Object.entries(rules).map(([k, v]) => `${k} ${v}`.trim()).join("; ");
const ALWAYS = { "object-src": "'none'", "base-uri": "'self'", "frame-ancestors": "'self'" };
/** Google, Meta y TikTok. Solo cargan si la persona acepta cookies; de cualquier otro sitio no se ejecuta nada. */
const MEASURE = ["https://*.googletagmanager.com", "https://*.google-analytics.com", "https://*.googleadservices.com", "https://*.doubleclick.net", "https://www.google.com", "https://connect.facebook.net", "https://analytics.tiktok.com"].join(" ");
/** Solo mientras se programa: React lo usa para explicar errores. */
const dev = () => (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "");

/** Qué puede cargar una página de la web. `path` es la dirección pública. */
export function webPolicy(path: string): string {
  // El motor de Cloudbeds trae sus propias piezas, que cambian sin avisar: aquí solo van los candados que no lo tocan.
  if (/^\/[a-z]{2}\/checkout$/.test(path)) return join(ALWAYS);
  return join({
    // Las páginas se preparan una sola vez para todos, por eso sus códigos no pueden llevar un sello por visita.
    "default-src": "'self'", "script-src": `'self' 'unsafe-inline' ${MEASURE}${dev()}`, "style-src": "'self' 'unsafe-inline'", "img-src": "'self' data: blob: https:", "media-src": "'self' blob: https:", "font-src": "'self' data:",
    "connect-src": "'self' https:", "frame-src": "'self' https:", "form-action": "'self'", ...ALWAYS,
  });
}

/** El Hub es más estricto: solo corre lo que lleva el sello de esa visita, y solo habla con este servidor, con el almacén y con la subida a Drive. */
export function hubPolicy(nonce: string, store = ""): string {
  const box = store && ` ${new URL(store).origin}`;
  return join({
    "default-src": "'self'", "script-src": `'self' 'nonce-${nonce}'${dev()}`, "style-src": "'self' 'unsafe-inline'", "img-src": `'self' data: blob:${box}`, "media-src": `'self' blob:${box}`, "font-src": "'self' data:",
    // A Google solo le habla para dejar los flyers en Drive.
    "connect-src": `'self'${box} https://www.googleapis.com/upload/drive/`, "frame-src": "'self'", "form-action": `'self'${box} https://accounts.google.com`, ...ALWAYS,
  });
}
/** Los archivos que se descargan ya traen su propio candado. */
export const isFilePath = (path: string) => /^\/(files|app-icon)\/|^\/[a-z]{2}\/brandbook\/files\//.test(path);
