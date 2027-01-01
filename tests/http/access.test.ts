import http from "node:http";
import { describe, expect, test } from "vitest";
import { users } from "@/data/seed/users";
import { levels } from "@/data/seed/levels";
import { canOpen, hubPages, sectionPath, sectionsFor } from "@/lib/hub/pages";
import { hubStrings } from "@/lib/i18n/hub";
import { brandbook, brandIntro } from "@/client/brandbook";
import { PUBLIC_BRAND_TABS } from "@/lib/hub/brandbook";
import { SITE_URL } from "@/lib/web/config";
import { seedPages } from "@/client/content/pages";
import { PAGE_SLUGS } from "@/lib/web/content";
import { webPath } from "@/lib/web/paths";
import { roomPath } from "@/lib/web/rooms";
import { WEB_LANGS } from "@/lib/web/langs";

const port = Number(process.env.PORT ?? 3000);

function get(host: string, path: string, user?: string, extra: Record<string, string> = {}) {
  return new Promise<{ status: number; body: string; headers: http.IncomingHttpHeaders }>((resolve, reject) => {
    const cookie = user ? `yak_demo_user=${user}; yak_hub_lang=es` : "yak_hub_lang=es";
    http.get({ host: "localhost", port, path, headers: { host, cookie, ...extra } }, (res) => {
      let body = "";
      res.setEncoding("utf8").on("data", (c) => (body += c)).on("end", () => resolve({ status: res.statusCode!, body, headers: res.headers }));
    }).on("error", reject);
  });
}
const hub = `hub.localhost:${port}`, web = `localhost:${port}`;
const t = hubStrings.es;

describe.concurrent.each(users)("$email entra por enlace directo", (user) => {
  const who = { level: levels.find((l) => l.id === user.levelId)!, overrides: user.overrides };
  test("ve solo lo que su nivel permite", async ({ expect }) => {
    const pages = hubPages.filter((p) => p.path !== "/");
    const results = await Promise.all(pages.map((p) => get(hub, p.path, user.id)));
    results.forEach((r, i) => {
      expect(r.status).toBe(200);
      // Una pantalla que falla también responde 200: el error viaja dentro.
      expect(r.body, `falla ${pages[i].path}`).not.toMatch(/data-dgst="\d+"|:E\{\\"digest\\":\\"\d+\\"/);
      expect(r.body.includes(`<h1 class="text-3xl">${t.noAccess.title}</h1>`), pages[i].path).toBe(!canOpen(who, pages[i]));
    });
  });
  test("el inicio de cada sección enseña solo sus pantallas permitidas", async ({ expect }) => {
    const mine = sectionsFor(who), groups = Object.keys(t.groups) as (keyof typeof t.groups)[];
    const results = await Promise.all(groups.map((g) => get(hub, sectionPath(g), user.id)));
    results.forEach((r, i) => {
      const pages = mine.find((s) => s.id === groups[i])?.pages;
      expect(r.status).toBe(200);
      expect(r.body.includes(`<h1 class="text-3xl">${t.noAccess.title}</h1>`), groups[i]).toBe(!pages);
      // Solo las fichas: el menú también enlaza las pantallas permitidas.
      const cards = [...r.body.matchAll(/<h3[^>]*><a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
      expect(cards, groups[i]).toEqual(pages?.map((p) => p.path) ?? []);
    });
  });
  test("los ingresos solo viajan a quien puede verlos", async ({ expect }) => {
    const { body } = await get(hub, "/", user.id);
    expect(body).toContain(t.home.hello);
    expect(/412,?500/.test(body)).toBe(["super_admin", "admin_yak"].includes(user.levelId));
  });
});

test("la pestaña del Hub tiene nombre e ícono", async () => {
  const { body } = await get(hub, "/login");
  const icon = /<link rel="icon" href="([^"]+)"/.exec(body)?.[1];
  expect((await get(hub, icon!)).status).toBe(200);
  expect((await get(hub, "/app-icon/otro.png")).status).toBe(404);
});
test("sin entrar, el Hub manda a la pantalla de entrada", async () => {
  for (const path of ["/", "/docs/contacts"]) {
    const r = await get(hub, path);
    expect(r.headers.location ?? r.body).toContain("/login");
    expect(r.body).not.toContain(t.home.sections);
  }
});
test("el Hub no se abre desde el dominio de la web", async () => {
  for (const path of ["/hub", "/hub/login", "/docs/contacts", "/login"]) expect((await get(web, path, "u-super")).status, path).toBe(404);
});
test("la web abre y los buscadores están bloqueados", async () => {
  const r = await get(web, "/en");
  expect(r.status).toBe(200);
  expect(r.body).toContain("Come for the lagoon.");
  expect(r.headers["x-robots-tag"]).toContain("noindex");
  expect((await get(web, "/robots.txt")).body).toContain("Disallow: /");
  // En el dominio propio decide el interruptor de Buscadores, que empieza apagado.
  const own = new URL(SITE_URL).hostname;
  for (const host of [own, `www.${own}`]) { const page = await get(host, "/es"); expect(page.headers["x-robots-tag"]).toBeUndefined(); expect(page.body).toContain('content="noindex'); }
  for (const host of [`hub.${own}`, `x${own}`, `${own}.example.com`]) expect((await get(host, "/")).headers["x-robots-tag"], host).toContain("noindex");
});
test("el acceso simulado no funciona fuera de esta computadora", async () => {
  const r = await get("hub.yakbacalar.com", "/login", "u-super");
  expect(r.body).toContain(t.loginUnavailable.title);
  expect(r.body).not.toContain("u-super\"");
});
// Primero sale la pantalla de carga (código 200) y el navegador completa el aviso; el título ya viene listo.
test("una dirección desconocida del Hub avisa que no existe", async () => {
  const { body } = await get(hub, "/no-existe", "u-super");
  expect(body.includes(`${t.notFound.title} · Yak Hub`)).toBe(true);
});

test("la raíz de la web elige idioma por dispositivo, respeta lo elegido y no mueve a los buscadores", async () => {
  const to = async (headers: Record<string, string>) => new URL((await get(web, "/?utm=x", undefined, headers)).headers.location!, "http://x");
  expect((await to({ "accept-language": "de-DE,de;q=0.9" })).pathname).toBe("/de");
  expect((await to({ "accept-language": "de", cookie: "yak_lang=it" })).pathname).toBe("/it");
  expect((await to({ "accept-language": "ja" })).search).toBe("?utm=x");
  expect((await get(web, "/", undefined, { "user-agent": "Googlebot/2.1" })).status).toBe(200);
});
test("todas las páginas abren en los 7 idiomas, con su idioma, sus alternativas y sin reseñas de ejemplo", async () => {
  await Promise.all(WEB_LANGS.flatMap((lang) => PAGE_SLUGS.map(async (slug) => {
    const { status, body } = await get(web, `/${lang}${webPath(lang, slug)}`);
    expect(status, `${lang}/${slug}`).toBe(200);
    expect(body.includes(`<html lang="${lang}"`)).toBe(true);
    expect(body.match(/rel="alternate" hrefLang=/gi)).toHaveLength(8);
    expect(body.includes("Reseña de ejemplo")).toBe(false);
  })));
}, 60_000);
test("una dirección desconocida de la web da error 404", async () => {
  for (const path of ["/es/nada", "/nada/x", "/es/site"]) expect((await get(web, path)).status, path).toBe(404);
});

test("el editor, su vista previa y los adjuntos no se abren sin permiso", async () => {
  const blocked = `<h1 class="text-3xl">${t.noAccess.title}</h1>`;
  for (const path of ["/web/editor/home", "/preview/es"]) {
    expect((await get(hub, path, "u-admin")).body.includes(blocked), path).toBe(true);
    expect((await get(hub, path, "u-super")).body.includes(blocked), path).toBe(false);
  }
  expect((await get(hub, "/preview/es")).body).not.toContain("Ven por la laguna");
  for (const user of [undefined, "u-reader", "u-super"]) expect((await get(hub, "/files/no-existe", user)).status).toBe(404);
  expect((await get(web, "/preview/es", "u-super")).status).toBe(404);
  expect((await get(web, "/media/..%2Fweb.json")).status).toBe(404);
});
test("sin permiso de teléfonos, el contacto del cliente no sale del servidor", async () => {
  const [staff, reader] = await Promise.all(["u-staff", "u-reader"].map((u) => get(hub, "/operations/tables", u)));
  expect(staff.body).toContain("leo@example.com");
  expect(reader.body).toContain("Leo Ejemplo");
  expect(/leo@example\.com|000 0001/.test(reader.body)).toBe(false);
});
test("cada quien ve solo sus avisos", async () => {
  expect((await get(hub, "/", "u-super")).body).toContain("Iker envió una solicitud");
  expect((await get(hub, "/", "u-dj")).body).not.toContain("Iker envió una solicitud");
});

test("cada habitación tiene su página, con su dirección en los 7 idiomas y en el mapa del sitio", async () => {
  const map = (await get(web, "/sitemap.xml")).body, rooms = seedPages.find((p) => p.slug === "rooms")!.blocks.flatMap((b) => b.items ?? []), suite = rooms.find((r) => r.id === "suite")!;
  await Promise.all(WEB_LANGS.map(async (lang) => {
    const path = `/${lang}${webPath(lang, roomPath(suite, rooms, lang))}`, { status, body } = await get(web, path);
    const old = await get(web, `/${lang}${webPath(lang, "rooms/lagoon-suite")}`);
    if (lang !== "en") expect([old.status, old.headers.location], lang).toEqual([308, path]);
    expect(status, lang).toBe(200);
    expect(body).toMatch(new RegExp(`rel="canonical" href="[^"]+${path}"`));
    expect(body.match(/rel="alternate" hrefLang=/gi)).toHaveLength(8);
    expect(body).toContain('"@type":"BreadcrumbList"');
    expect(map).toContain(`${path}</loc>`);
  }));
  for (const path of ["/es/habitaciones/nada", "/es/habitaciones/lagoon-suite/x", "/es/actividades/yoga"]) expect((await get(web, path)).status, path).toBe(404);
  expect((await get(hub, "/preview/es/rooms/lagoon-suite", "u-super")).body).toContain("Suite Laguna");
});
test("la web y el Hub llevan sus candados de seguridad", async () => {
  const home = await get(web, "/es"), login = await get(hub, "/login"), pay = await get(web, "/es/checkout"), csp = (r: typeof home) => String(r.headers["content-security-policy"]);
  for (const r of [home, login]) {
    expect(r.headers).toMatchObject({ "x-content-type-options": "nosniff", "x-frame-options": "SAMEORIGIN", "referrer-policy": "strict-origin-when-cross-origin" });
    expect(csp(r)).toContain("frame-ancestors 'self'");
  }
  // En el Hub cada código lleva el sello de esa visita, y cambia en la siguiente.
  const seal = /'nonce-(\w+)'/.exec(csp(login))![1];
  expect(csp(login)).not.toMatch(/script-src[^;]*unsafe-inline/);
  for (const tag of login.body.match(/<script\b[^>]*>/g)!) expect(tag).toContain(`nonce="${seal}"`);
  expect(csp(await get(hub, "/login"))).not.toContain(seal);
  // El motor de la reserva trae sus propias piezas.
  expect(csp(pay)).not.toContain("script-src");
  expect((await get(web, "/wp-login.php")).status).toBe(410);
});
test("la guía para las IAs trae datos reales y nada interno", async () => {
  const { status, body } = await get(web, "/llms.txt");
  expect(status).toBe(200);
  for (const part of ["## Rooms", "## Questions and answers", "/en/house-rules", "Check-in: "]) expect(body).toContain(part);
  expect(body).not.toMatch(/undefined|Reseña de ejemplo/);
});
test("el listón sale en la web sin datos internos", async () => {
  const { body } = await get(web, "/es");
  expect(body).toContain('aria-label="Promociones"');
  expect(body).not.toContain("Pedir credencial");
});
test("el brandbook para externos abre sin entrar y no muestra Hospitalidad", async () => {
  const secret = [brandIntro.hospitality.title, ...brandbook.hospitality.flatMap((s) => [s.title, ...s.cards.map((c) => c.title)])];
  await Promise.all((["es", "en"] as const).flatMap((lang, i) => PUBLIC_BRAND_TABS.map(async (tab) => {
    const { status, body } = await get(web, `/${lang}/brandbook${tab === "story" ? "" : `/${tab}`}`);
    expect(status, tab).toBe(200);
    expect(body).toContain(brandIntro[tab].title[i].replace(/'/g, "&#x27;"));
    expect(body.includes('content="noindex')).toBe(true);
    for (const text of secret) expect(body.includes(`>${text[i]}<`), `${tab}: ${text[i]}`).toBe(false);
    expect(/Drive|Subir un logo|Upload a logo|\/files\/(?!yak)[\w-]{20,}/.test(body), tab).toBe(false);
  })));
  for (const path of ["/es/brandbook/hospitality", "/es/brandbook/nada", "/es/brandbook/logo/x", "/es/brandbook/files/nada.svg"]) expect((await get(web, path)).status, path).toBe(404);
  expect((await get(web, "/fr/brandbook/logo")).headers.location).toContain("/en/brandbook/logo");
  expect((await get(web, "/sitemap.xml")).body).not.toContain("brandbook");
}, 60_000);

test("el último paso de la reserva abre en todos los idiomas y no sale en buscadores", async () => {
  await Promise.all(WEB_LANGS.map(async (lang) => { const { status, body } = await get(web, `/${lang}/checkout?checkin=2027-01-12&checkout=2027-01-14`); expect(status, lang).toBe(200); expect(body).toContain('content="noindex'); }));
  expect((await get(web, "/sitemap.xml")).body).not.toContain("/checkout");
});
