import http from "node:http";
import { describe, expect, test } from "vitest";
import { users } from "@/data/seed/users";
import { levels } from "@/data/seed/levels";
import { canOpen, hubPages } from "@/lib/hub/pages";
import { hubStrings } from "@/lib/i18n/hub";

const port = Number(process.env.PORT ?? 3000);

function get(host: string, path: string, user?: string) {
  return new Promise<{ status: number; body: string; headers: http.IncomingHttpHeaders }>((resolve, reject) => {
    const cookie = user ? `yak_demo_user=${user}; yak_hub_lang=es` : "yak_hub_lang=es";
    http.get({ host: "localhost", port, path, headers: { host, cookie } }, (res) => {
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
      expect(r.body.includes(`<h1 class="text-3xl">${t.noAccess.title}</h1>`), pages[i].path).toBe(!canOpen(who, pages[i]));
    });
  });
  test("los ingresos solo viajan a quien puede verlos", async ({ expect }) => {
    const { body } = await get(hub, "/", user.id);
    expect(body).toContain(t.home.hello);
    expect(/412,?500/.test(body)).toBe(["super_admin", "admin_yak"].includes(user.levelId));
  });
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
  const r = await get(web, "/");
  expect(r.status).toBe(200);
  expect(r.body).toContain("Where stories begin.");
  expect(r.headers["x-robots-tag"]).toContain("noindex");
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
