import type { User } from "@/lib/data/types";

/** Personas inventadas, una por nivel, más una con excepción individual. */
export const users: User[] = [
  { id: "u-super", firstName: "Renata", lastName: "Ejemplo", email: "super@example.com", levelId: "super_admin", active: true },
  { id: "u-admin", firstName: "Bruno", lastName: "Ejemplo", email: "admin@example.com", levelId: "admin_yak", active: true },
  { id: "u-staff", firstName: "Camila", lastName: "Ejemplo", email: "staff@example.com", levelId: "staff", active: true },
  { id: "u-activities", firstName: "Iker", lastName: "Ejemplo", email: "actividades@example.com", levelId: "activities_manager", active: true },
  { id: "u-dj", firstName: "Noa", lastName: "Ejemplo", email: "dj@example.com", levelId: "dj_manager", active: true },
  { id: "u-volunteer", firstName: "Sam", lastName: "Ejemplo", email: "voluntario@example.com", levelId: "volunteer", active: true },
  { id: "u-reader", firstName: "Alex", lastName: "Ejemplo", email: "lectura@example.com", levelId: "read_only", active: true },
  {
    id: "u-exception", firstName: "Dani", lastName: "Ejemplo", email: "excepcion@example.com", levelId: "staff", active: true,
    overrides: { sections: { metrics: { actions: ["view"] } } },
  },
];
