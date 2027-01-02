import { describe, expect, test } from "vitest";
import { forms, readForm } from "@/lib/hub/forms";
import { hubStrings } from "@/lib/i18n/hub";

const options = { talents: ["t1"], types: ["ty"], categories: ["c1"] };
const read = (form: keyof typeof forms, input: object) => readForm(forms[form], input, options);

test("cada campo tiene nombre en español e inglés", () => {
  for (const lang of ["es", "en"] as const) for (const [form, defs] of Object.entries(forms)) for (const d of defs) expect(hubStrings[lang].fields[d.key as keyof typeof hubStrings.es.fields], `${form}.${d.key}`).toBeTruthy();
});
test("pide lo obligatorio y descarta lo que no conoce", () => {
  expect(read("activity", {}).errors).toEqual(["name", "startTime", "endTime"]);
  const ok = read("activity", { name: { values: { es: " Yoga " } }, startTime: "08:00", endTime: "09:00", guestPrice: 0, talentId: "t1", id: "hack", malo: 1 });
  expect(ok.errors).toEqual([]);
  expect(ok.data).toMatchObject({ startTime: "08:00", guestPrice: 0, talentId: "t1" });
  expect(Object.keys(ok.data)).not.toContain("malo");
  expect(Object.keys(ok.data)).not.toContain("id");
});
test("marca datos no válidos", () => {
  const { errors } = read("event", { typeId: "otro", name: "X", date: "2026-02-30", startTime: "25:00", endTime: "02:00", guestPrice: -1, mediaUrl: "javascript:alert(1)", talentId: "nadie" });
  expect(errors.sort()).toEqual(["date", "guestPrice", "mediaUrl", "startTime", "talentId", "typeId"]);
});
test("la oferta de una promo es opcional y corta", () => {
  const promo = (deal: unknown) => read("promo", { name: { values: { es: "Happy" } }, startTime: "12:00", endTime: "14:00", deal });
  expect(promo(" 2x1 ")).toMatchObject({ errors: [], data: { deal: "2x1", price: 0 } });
  expect(promo("").data.deal).toBeUndefined();
  expect(promo("x".repeat(13)).errors).toEqual(["deal"]);
});
test("horarios extra: los vacíos no cuentan, los incompletos se marcan y hay un máximo", () => {
  const promo = (moreTimes: unknown) => read("promo", { name: { values: { es: "Happy" } }, startTime: "12:00", endTime: "14:00", moreTimes });
  expect(promo([{ startTime: "6 pm", endTime: "2000", malo: 1 }, { startTime: "", endTime: "" }])).toMatchObject({ errors: [], data: { moreTimes: [{ startTime: "18:00", endTime: "20:00" }] } });
  expect(promo([{ startTime: "18:00", endTime: "20:00", malo: 1 }]).data.moreTimes).toEqual([{ startTime: "18:00", endTime: "20:00" }]);
  for (const none of [undefined, [], "x", [null]]) expect(promo(none)).toMatchObject({ errors: [], data: { moreTimes: undefined } });
  for (const bad of [[{ startTime: "18:00" }], [{ startTime: "25:00", endTime: "20:00" }], Array(4).fill({ startTime: "18:00", endTime: "20:00" })]) expect(promo(bad).errors).toEqual(["moreTimes"]);
});
describe("datos bancarios", () => {
  const contact = (over: object) => read("contact", { categoryId: "c1", firstName: "Ana", ...over }).errors;
  test("la CLABE lleva 18 números", () => {
    expect(contact({ clabe: "000000000000000000" })).toEqual([]);
    expect(contact({ clabe: "123" })).toEqual(["clabe"]);
  });
  test("no se puede guardar un número de tarjeta en ningún campo de cuenta", () => {
    expect(contact({ account: "4111 1111 1111 1111" })).toEqual(["account"]);
    expect(contact({ account: "0000000001" })).toEqual([]);
  });
  test("tampoco en las notas", () => expect(contact({ notes: "tarjeta 4111-1111-1111-1111 vence" })).toEqual(["notes"]));
});
