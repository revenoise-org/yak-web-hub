import { describe, expect, test } from "vitest";
import { access, can, fieldAccess, canSeeField } from "@/lib/permissions/check";
import { levels } from "@/data/seed/levels";
import type { LevelId, Overrides } from "@/lib/permissions/types";

const as = (id: LevelId, overrides?: Overrides) => ({ level: levels.find((l) => l.id === id)!, overrides });

describe("niveles iniciales", () => {
  test("solo Super admin entra a Settings y al editor de la web", () => {
    for (const level of levels) {
      const expected = level.id === "super_admin";
      expect(can(as(level.id), "settings", "view"), level.id).toBe(expected);
      expect(can(as(level.id), "web_editor", "edit"), level.id).toBe(expected);
    }
  });
  test("Solo lectura no crea, edita ni borra en ninguna sección", () => {
    const grants = Object.values(as("read_only").level.sections);
    expect(grants.length).toBeGreaterThan(0);
    for (const g of grants) expect(g!.actions).toEqual(["view"]);
  });
  test("Staff crea solicitudes pero no las edita", () => {
    expect(can(as("staff"), "requests", "create")).toBe(true);
    expect(can(as("staff"), "requests", "edit")).toBe(false);
  });
  test("DJ Manager edita la semana solo en eventos nocturnos y contactos solo de talento", () => {
    expect(access(as("dj_manager"), "agenda_week", "edit")).toBe("night");
    expect(access(as("dj_manager"), "contacts", "edit")).toBe("talent");
    expect(can(as("dj_manager"), "agenda_activities", "view")).toBe(false);
  });
  test("las minutas son siempre las propias, también para Super admin", () => {
    expect(access(as("super_admin"), "minutes", "view")).toBe("own");
    expect(access(as("volunteer"), "minutes", "view")).toBe("none");
  });
});

describe("campos sensibles", () => {
  test("cuenta y CLABE solo Super admin y Admin Yak", () => {
    for (const level of levels) {
      const expected = level.id === "super_admin" || level.id === "admin_yak";
      expect(canSeeField(as(level.id), "clabe"), level.id).toBe(expected);
      expect(canSeeField(as(level.id), "account"), level.id).toBe(expected);
    }
  });
  test("Activities Manager ve ingresos solo de la agenda", () => {
    expect(fieldAccess(as("activities_manager"), "income")).toBe("agenda");
  });
  test("DJ Manager ve teléfonos solo de talento; Voluntario ninguno", () => {
    expect(fieldAccess(as("dj_manager"), "phone")).toBe("talent");
    expect(fieldAccess(as("volunteer"), "phone")).toBe("none");
  });
});

describe("excepciones por persona", () => {
  test("una excepción puede dar acceso que el nivel no tiene", () => {
    expect(can(as("staff"), "metrics", "view")).toBe(false);
    expect(can(as("staff", { sections: { metrics: { actions: ["view"] } } }), "metrics", "view")).toBe(true);
  });
  test("una excepción puede quitar acceso que el nivel sí tiene", () => {
    const v = as("admin_yak", { sections: { contacts: { actions: [] } }, fields: { clabe: "none" } });
    expect(can(v, "contacts", "view")).toBe(false);
    expect(canSeeField(v, "clabe")).toBe(false);
  });
  test("sin permiso de ver, ninguna otra acción cuenta", () => {
    expect(can(as("staff", { sections: { links: { actions: ["edit"] } } }), "links", "edit")).toBe(false);
  });
});
