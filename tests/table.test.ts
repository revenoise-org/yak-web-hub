import { expect, test } from "vitest";
import { readTableForm } from "@/lib/web/table-form";
import { createLimiter } from "@/lib/rate-limit";

const form = (over: Record<string, string> = {}) => {
  const f = new FormData();
  for (const [k, v] of Object.entries({ name: " Ana ", phone: "", email: "ana@example.com", date: "2027-01-02", time: "19:30", people: "4", notes: "", ...over })) f.set(k, v);
  return f;
};
const today = "2026-12-29";

test("acepta una solicitud completa y limpia los espacios", () => {
  expect(readTableForm(form(), today)).toEqual({ data: { name: "Ana", email: "ana@example.com", date: "2027-01-02", time: "19:30", people: 4 } });
});
test("basta con teléfono o correo, pero uno debe ser válido", () => {
  expect(readTableForm(form({ email: "", phone: "+52 000 000 0000" }), today).errors).toBeUndefined();
  expect(readTableForm(form({ email: "" }), today).errors).toEqual(["contact"]);
  expect(readTableForm(form({ email: "ana@" }), today).errors).toEqual(["contact"]);
});
test("señala cada campo con error", () => {
  expect(readTableForm(form({ name: "", date: "2026-12-28", time: "25:00", people: "0" }), today).errors).toEqual(["name", "date", "time", "people"]);
  expect(readTableForm(form({ people: "2.5" }), today).errors).toEqual(["people"]);
  expect(readTableForm(new FormData(), today).errors).toEqual(["name", "contact", "date", "time", "people"]);
});
test("recorta notas muy largas", () => expect(readTableForm(form({ notes: "x".repeat(5000) }), today).data!.notes).toHaveLength(1000));

test("el límite frena repeticiones y se libera con el tiempo", () => {
  const allow = createLimiter(2, 1000);
  expect([allow("a", 0), allow("a", 10), allow("a", 20), allow("b", 20), allow("a", 1005)]).toEqual([true, true, false, true, true]);
});
