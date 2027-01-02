import { execFileSync } from "node:child_process";
import { expect, test } from "vitest";
import { formatDateTime } from "@/lib/hub/format";
import { cleanTime, hoursOf, hoursText, isTime, timeOptions } from "@/lib/time";

test("lo que se escribe queda en 24 horas", () => {
  const cases = { "9": "09:00", "930": "09:30", "1930": "19:30", "9:05": "09:05", "21.30": "21:30", "20h": "20:00", "7:30 pm": "19:30", "12 a.m.": "00:00", "12:15 PM": "12:15", "24:00": "00:00", "": "" };
  for (const [typed, out] of Object.entries(cases)) expect(cleanTime(typed), typed).toBe(out);
  for (const bad of ["25:00", "19:75", "13 pm", "noche", "19:3"]) expect(isTime(cleanTime(bad)), bad).toBe(false);
});
test("la lista de horas: cada 15 minutos, dentro del horario y sin perder la que ya estaba", () => {
  const all = timeOptions();
  expect([all.length, all[0], all.at(-1), all.every(isTime)]).toEqual([96, "06:00", "05:45", true]);
  expect(timeOptions({ keep: "20:10" }).slice(56, 59)).toEqual(["20:00", "20:10", "20:15"]);
  expect(timeOptions({ keep: "noche" })).toEqual(all);
  expect(timeOptions({ from: "23:30", until: "00:15" })).toEqual(["23:30", "23:45", "00:00", "00:15"]);
  expect(timeOptions({ from: "", until: "" })).toEqual(all);
});
test("las fechas con hora salen en 24 horas en los dos idiomas", () => {
  for (const lang of ["es", "en"] as const) expect(formatDateTime("2027-01-02T01:05:00Z", lang)).toMatch(/\b(19|20):05$/);
});
test("ninguna pantalla ni texto usa AM/PM", () => {
  const found = execFileSync("git", ["grep", "-nIiE", "type=\"time\"|[0-9] ?[ap][.]? ?m([^a-z]|$)", "--", "app", "components", "client", "lib", "data"], { encoding: "utf8" }).split("\n")
    .filter((l) => l && !/^(client\/content\/retired\.ts|lib\/(time|phone)\.ts|components\/hub\/editor\/block-fields\.tsx):/.test(l));
  expect(found).toEqual([]);
});
test("todos los horarios de una promo, en orden, sin repetir y con la madrugada al final", () => {
  const h = (startTime: string, endTime: string) => ({ startTime, endTime }), p = { ...h("18:00", "20:00"), moreTimes: [h("00:30", "02:00"), h("12:00", "14:00"), h("18:00", "20:00")] };
  expect(hoursOf(p).map((x) => x.startTime)).toEqual(["12:00", "18:00", "00:30"]);
  expect([hoursText(h("12:00", "14:00"), "es-MX"), hoursText({ ...h("12:00", "14:00"), moreTimes: [h("18:00", "20:00")] }, "es-MX")]).toEqual(["12:00 – 14:00", "12:00 – 14:00 y 18:00 – 20:00"]);
});
