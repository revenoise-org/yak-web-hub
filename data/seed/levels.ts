import type { Grant, Level, Scope } from "@/lib/permissions/types";

const view: Grant = { actions: ["view"] };
const viewCreate: Grant = { actions: ["view", "create"] };
const all: Grant = { actions: ["view", "create", "edit", "delete"] };
const editOnly = (scope?: Scope): Grant => ({ actions: ["view", "edit"], ...(scope && { scope }) });
const allOf = (scope: Scope): Grant => ({ ...all, scope });

/** Valores iniciales aprobados en docs/especificacion.md, sección 5. Se podrán editar en Settings (fase 6). */
export const levels: Level[] = [
  {
    id: "super_admin",
    sections: {
      home: all, branding: all, links: all, contacts: all, minutes: allOf("own"), metrics: all,
      agenda_week: all, agenda_activities: all, agenda_events: all, agenda_promos: all, agenda_results: all,
      operations: all, requests: all, table_reservations: all, web_editor: all, reports: all, lists: all, keys: all, monitoring: all, settings: all, wall: all,
    },
    fields: { income: "all", phone: "all", account: "all", clabe: "all" },
  },
  {
    id: "admin_yak",
    sections: {
      home: view, branding: all, links: all, contacts: all, minutes: allOf("own"), metrics: view,
      agenda_week: all, agenda_activities: all, agenda_events: all, agenda_promos: all, agenda_results: all,
      operations: all, requests: all, table_reservations: all, reports: all, lists: all, wall: viewCreate,
    },
    fields: { income: "all", phone: "all", account: "all", clabe: "all" },
  },
  {
    id: "staff",
    sections: {
      home: view, branding: view, links: view, contacts: view, minutes: allOf("own"),
      agenda_week: view, agenda_activities: view, agenda_events: view, agenda_promos: view,
      operations: view, requests: viewCreate, table_reservations: editOnly(), wall: viewCreate,
    },
    fields: { phone: "all" },
  },
  {
    id: "activities_manager",
    sections: {
      home: view, branding: view, links: view, contacts: view, minutes: allOf("own"),
      agenda_week: all, agenda_activities: all, agenda_events: all, agenda_promos: all, agenda_results: all,
      requests: viewCreate, wall: viewCreate,
    },
    fields: { income: "agenda" },
  },
  {
    id: "dj_manager",
    sections: {
      home: view, branding: view, links: view, contacts: editOnly("talent"), minutes: allOf("own"),
      agenda_week: allOf("night"), agenda_events: all, requests: viewCreate, wall: viewCreate,
    },
    fields: { phone: "talent" },
  },
  {
    id: "volunteer",
    sections: {
      home: view, branding: view, links: view,
      agenda_week: view, agenda_activities: view, agenda_promos: view, wall: viewCreate,
    },
    fields: {},
  },
  {
    id: "read_only",
    sections: {
      home: view, branding: view, links: view, contacts: view,
      agenda_week: view, agenda_activities: view, agenda_events: view, agenda_promos: view,
      operations: view, table_reservations: view, wall: view,
    },
    fields: {},
  },
];
