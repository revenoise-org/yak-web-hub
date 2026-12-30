import { existsSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { hubPages, sectionsFor, visiblePages } from "@/lib/hub/pages";
import { buildHome } from "@/lib/hub/home";
import { hubStrings } from "@/lib/i18n/hub";
import { levels } from "@/data/seed/levels";
import { homeSample } from "@/data/seed/home";
import type { LevelId } from "@/lib/permissions/types";

const sample = { ...homeSample, events: [{ id: "e1", name: { es: "Yoga", en: "Yoga" }, date: "2026-12-29", startTime: "08:00", kind: "activity" as const }] };
const as = (id: LevelId) => ({ level: levels.find((l) => l.id === id)! });

describe("menú", () => {
  test("cada pantalla del menú tiene su archivo y su propia dirección", () => {
    expect(new Set(hubPages.map((p) => p.path)).size).toBe(hubPages.length);
    for (const p of hubPages) expect(existsSync(`app/hub/(app)${p.path === "/" ? "" : p.path}/page.tsx`), p.path).toBe(true);
  });
  test("Voluntario ve la agenda pero no contactos, métricas ni Settings", () => {
    const paths = visiblePages(as("volunteer")).map((p) => p.section);
    expect(paths).toContain("agenda_week");
    for (const s of ["contacts", "metrics", "settings", "web_editor"]) expect(paths).not.toContain(s);
  });
  test("enviar solicitud pide permiso de crear", () => {
    const v = { ...as("staff"), overrides: { sections: { requests: { actions: ["view" as const] } } } };
    const ids = visiblePages(v).map((p) => p.id);
    expect(ids).toContain("request_status");
    expect(ids).not.toContain("request_new");
  });
});

describe("Home solo entrega lo permitido", () => {
  test("Admin Yak recibe operación, ingresos y eventos", () => {
    const h = buildHome(as("admin_yak"), sample);
    expect(h).toEqual({ operation: sample.operation, income: sample.income, events: sample.events });
  });
  test("Staff no recibe ingresos", () => {
    const h = buildHome(as("staff"), sample);
    expect(h.operation).toBeDefined();
    expect("income" in h).toBe(false);
  });
  test("ver ingresos de la agenda no da acceso a los del hostal", () => {
    expect("income" in buildHome(as("activities_manager"), sample)).toBe(false);
  });
  test("Voluntario solo recibe eventos", () => {
    expect(Object.keys(buildHome(as("volunteer"), sample))).toEqual(["events"]);
  });
});

test("español e inglés tienen los mismos textos y ninguno vacío", () => {
  const flat = (o: object, pre = ""): [string, unknown][] =>
    Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? flat(v, `${pre}${k}.`) : [[pre + k, v] as [string, unknown]]));
  const es = flat(hubStrings.es), en = flat(hubStrings.en);
  expect(en.map(([k]) => k).sort()).toEqual(es.map(([k]) => k).sort());
  for (const [k, v] of [...es, ...en]) expect(String(v).trim(), k).not.toBe("");
});

describe("secciones del menú", () => {
  test("cada pantalla, menos Home, vive en una sección y nadie recibe secciones vacías", () => {
    for (const p of hubPages) expect(!!p.group, p.id).toBe(p.id !== "home");
    const ids = sectionsFor(as("volunteer")).map((s) => s.id);
    expect(ids).toContain("agenda");
    expect(ids).not.toContain("settings");
    for (const s of sectionsFor(as("super_admin"))) expect(s.pages.length, s.id).toBeGreaterThan(0);
  });
  test("cada pantalla explica para qué sirve en los dos idiomas", () => {
    for (const p of hubPages) for (const t of [hubStrings.es, hubStrings.en]) expect(t.about[p.id], p.id).toBeTruthy();
  });
});
