import { describe, expect, test } from "vitest";
import { internalPath, isLocalHost, publicPath, routeRequest, surfaceForHost, webOrigin } from "@/lib/routing";

describe("separación por dominio", () => {
  test.each([
    ["localhost:3000", "web"],
    ["yakbacalar.com", "web"],
    ["www.yakbacalar.com", "web"],
    ["hub.localhost:3000", "hub"],
    ["HUB.yakbacalar.com", "hub"],
    ["hubris.example.com", "web"],
    ["yak-hub.vercel.app", "hub"],
    ["yak-web-hub.vercel.app", "web"],
    ["otro-yak-hub.vercel.app", "web"],
    [null, "web"],
  ])("%s muestra %s", (host, surface) => expect(surfaceForHost(host)).toBe(surface));

  test("el Hub no se abre desde el dominio de la web", () => {
    expect(internalPath("localhost:3000", "/hub/docs/contacts")).toBe("/web/hub/docs/contacts");
  });
  test("cada dominio lleva a su carpeta", () => {
    expect(internalPath("hub.localhost:3000", "/")).toBe("/hub");
    expect(internalPath("hub.localhost:3000", "/docs/links")).toBe("/hub/docs/links");
    expect(internalPath("localhost:3000", "/")).toBe("/web");
  });
  test("la dirección interna se convierte en la que ve la persona", () => {
    expect(publicPath("/hub")).toBe("/");
    expect(publicPath("/hub/docs/links")).toBe("/docs/links");
    expect(publicPath("/docs/links")).toBe("/docs/links");
  });
});

test("el login simulado solo se reconoce en esta computadora", () => {
  expect(isLocalHost("hub.localhost:3000")).toBe(true);
  expect(isLocalHost("localhost:3000")).toBe(true);
  expect(isLocalHost("hub.yakbacalar.com")).toBe(false);
  expect(isLocalHost("localhost.example.com")).toBe(false);
  expect(isLocalHost(null)).toBe(false);
});

test("el brandbook para externos llega en español o inglés", () => {
  const go = (pathname: string, cookieLang?: string) => routeRequest({ host: "localhost:3000", pathname, cookieLang });
  expect(go("/brandbook", "es")).toEqual({ type: "redirect", path: "/es/brandbook" });
  expect(go("/brandbook", "de")).toEqual({ type: "redirect", path: "/en/brandbook" });
  expect(go("/fr/brandbook/logo")).toEqual({ type: "redirect", path: "/en/brandbook/logo" });
  expect(go("/es/brandbook/logo")).toEqual({ type: "rewrite", path: "/web/es/brandbook/logo" });
});
test("el Hub enlaza a la web que le corresponde", () => {
  expect(webOrigin("hub.localhost:3000")).toBe("http://localhost:3000");
  expect(webOrigin("yak-hub.vercel.app")).toBe("https://yak-web-hub.vercel.app");
  expect(webOrigin("hub.yakbacalar.com")).toBe("https://yakbacalar.com");
});
