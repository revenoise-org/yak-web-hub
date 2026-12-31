import { existsSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { appearanceStyle, cleanAppearance, COLORS, colorProblem, coverPhoto, COVERS, ORIGINAL, SUGGESTED, THEMES } from "@/lib/hub/appearance";
import { FONTS, fontStyle } from "@/lib/hub/fonts";
import { MODULE_GROUPS, MODULES } from "@/lib/hub/modules";
import { hubPages, sectionPath, sectionsFor, visiblePages } from "@/lib/hub/pages";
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
  test("el inicio de cada sección no choca con una pantalla y tiene su texto en los dos idiomas", () => {
    for (const { id } of sectionsFor(as("super_admin"))) {
      expect(hubPages.map((p) => p.path)).not.toContain(sectionPath(id));
      for (const lang of ["es", "en"] as const) expect(hubStrings[lang].groupAbout[id]).toBeTruthy();
    }
  });
  test("Apariencia es solo de Super admin", () => {
    for (const l of levels) expect(visiblePages(as(l.id)).some((p) => p.id === "settings_appearance"), l.id).toBe(l.id === "super_admin");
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

describe("apariencia", () => {
  const photos = ["/media/casa-1.webp"], none = { images: {}, colors: {} };
  test("los colores originales y los sugeridos se leen bien, y coinciden con los estilos", () => {
    const css = readFileSync("client/theme.css", "utf8");
    for (const theme of THEMES) {
      const block = css.slice(css.indexOf(theme === "light" ? ":root," : "\n.dark {"));
      for (const id of COLORS) {
        expect(block.match(new RegExp(`--${id}: (#[0-9a-f]{6})`))![1], `${theme} ${id}`).toBe(ORIGINAL[theme][id]);
        for (const c of [ORIGINAL[theme][id], ...SUGGESTED[theme][id]]) expect(colorProblem(theme, id, c), `${theme} ${id} ${c}`).toBeNull();
      }
    }
  });
  test("no deja colores que no se leen ni textos raros en los estilos", () => {
    expect(colorProblem("light", "background", "#3d2c5e")).toBe("read");
    expect(colorProblem("light", "primary", "#ffffff")).toBe("hidden");
    for (const primary of ["red", "#fff", "#ffffff", "url(x)", 5]) expect(cleanAppearance({ colors: { light: { primary } } }, photos), String(primary)).toBeNull();
    expect(cleanAppearance({ colors: { light: { primary: ORIGINAL.light.primary, otra: "#000000" } }, images: { otra: {} } }, photos)).toEqual(none);
  });
  test("las letras se ajustan al color y lo que no cambió no lleva estilo", () => {
    expect(appearanceStyle(none, "light")).toEqual({});
    const look = cleanAppearance({ colors: { light: { primary: "#feddaa" } } }, photos)!;
    expect(appearanceStyle(look, "light")).toEqual({ "--primary": "#feddaa", "--primary-foreground": "#3d2c5e" });
    expect(appearanceStyle(look, "dark")).toEqual({});
  });
  test("cada letra para elegir se carga en el Hub; una desconocida o la de Yak no se guarda", () => {
    const loaded = readFileSync("app/hub/fonts.ts", "utf8") + readFileSync("app/fonts.ts", "utf8");
    expect(FONTS).toHaveLength(12);
    for (const f of FONTS) expect(loaded, f.name).toContain(`"${f.css}"`);
    expect(cleanAppearance({ brand: { heading: "poppins", body: "dm-sans" } }, photos)!.brand).toEqual({ heading: "poppins" });
    expect(cleanAppearance({ brand: { heading: "outfit", body: "x; color: red" } }, photos)!.brand).toBeUndefined();
    expect(fontStyle({ heading: "x" })).toEqual({ "--hub-heading": "var(--font-outfit-full)", "--hub-body": "var(--font-dm-sans)" });
  });
  test("solo fotos de la biblioteca; sin elegir, cada portada tiene la suya", () => {
    expect(cleanAppearance({ images: { home: { url: "https://example.com/x.webp" } } }, photos)).toBeNull();
    const look = cleanAppearance({ images: { home: { url: photos[0], focus: "rara" } }, welcome: { es: " Hola ", en: "" } }, photos)!;
    expect(look).toEqual({ images: { home: { url: photos[0], focus: "center" } }, colors: {}, welcome: { es: "Hola", en: "" } });
    for (const id of COVERS) { const photo = coverPhoto(none, id); if (id === "login") expect(photo).toBeNull(); else expect(existsSync(`public${photo!.src}`), id).toBe(true); }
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
  test("lo de un módulo apagado no sale en Home", () => {
    expect(buildHome({ ...as("super_admin"), off: ["operations", "agenda"] }, sample)).toEqual({});
  });
  test("cada pantalla fuera de Settings se puede apagar", () => {
    for (const g of MODULE_GROUPS) expect(hubPages.filter((p) => p.group === g).map((p) => p.id), g).toEqual([...MODULES[g]]);
    expect(new Set(hubPages.flatMap((p) => p.group ?? []))).toEqual(new Set([...MODULE_GROUPS, "settings"]));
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
