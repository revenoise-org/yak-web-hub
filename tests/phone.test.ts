import { expect, test } from "vitest";
import { forms, readForm } from "@/lib/hub/forms";
import { cleanPhone, COUNTRIES, HOME_COUNTRY, isPhone, joinPhone, splitPhone } from "@/lib/phone";

test("cada país sale una vez, con nombre y un código que no se confunde con otro", () => {
  const names = new Intl.DisplayNames(["es"], { type: "region" }), codes = [...new Set(COUNTRIES.map((c) => c.code))];
  expect(new Set(COUNTRIES.map((c) => c.iso)).size).toBe(COUNTRIES.length);
  for (const c of COUNTRIES) { expect(c.code, c.iso).toMatch(/^[1-9]\d{0,2}$/); expect(names.of(c.iso), c.iso).not.toBe(c.iso); }
  for (const a of codes) expect(codes.filter((b) => b !== a && b.startsWith(a)), a).toEqual([]);
  expect(COUNTRIES.some((c) => c.iso === HOME_COUNTRY)).toBe(true);
});
test("separa el país y vuelve a dar el mismo teléfono", () => {
  expect(splitPhone("+52 000 000 0001")).toEqual({ iso: "MX", number: "000 000 0001" });
  expect(splitPhone("+33612345678")).toEqual({ iso: "FR", number: "612345678" });
  expect(splitPhone("0049 (30) 0000")).toEqual({ iso: "DE", number: "(30) 0000" });
  expect(splitPhone("+1 000 000 0000", "CA").iso).toBe("CA");
  expect(splitPhone("+", "FR")).toEqual({ iso: "FR", number: "+" });
  for (const v of ["+52 000 000 0001", "+44 20 0000 0000", "+502 0000 0000"]) expect(joinPhone(splitPhone(v))).toBe(v);
});
test("se guarda con código, y sin el 0 que solo se marca dentro del país", () => {
  expect([cleanPhone("000 000 0000"), cleanPhone(" "), joinPhone({ iso: "FR", number: "06 12 34 56 78" }), joinPhone({ iso: "IT", number: "06 1234567" })]).toEqual(["+52 000 000 0000", "", "+33 6 12 34 56 78", "+39 06 1234567"]);
  expect(["+52 000 000 0000", "000 000 0000", "+52 12", "+52 abc", "+999 000 0000", "+52 0000 0000 0000 00"].map(isPhone)).toEqual([true, false, false, false, false, false]);
  const phone = forms.contact.filter((f) => f.key === "phone");
  expect(readForm(phone, { phone: "000 000 0000" }, {})).toEqual({ data: { phone: "+52 000 000 0000" }, errors: [] });
  expect(readForm(phone, { phone: "abc" }, {}).errors).toEqual(["phone"]);
  expect(readForm(phone, { phone: "" }, {})).toEqual({ data: {}, errors: [] });
});
