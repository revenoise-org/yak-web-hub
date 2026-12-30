import { describe, expect, test } from "vitest";
import { byWeekdays, byWeeks, cleanBoard, layoutOf, moveItem, slices, typesFor, type ChartRow } from "@/lib/hub/charts";
import { addDays } from "@/lib/web/booking";

const days = (n: number): ChartRow[] => Array.from({ length: n }, (_, i) => ({ key: addDays("2026-12-07", i), label: `d${i}`, values: [i + 1] }));

describe("tableros", () => {
  test("lo que llega del navegador se limpia", () => {
    expect(cleanBoard([{ id: "a", w: 99, h: -4, type: "3d" }, { id: "a", w: 4, h: 4 }, { id: "<x>", w: 4, h: 4 }, null, { id: "b", w: 6, h: 5, type: "pie" }])).toEqual([{ id: "a", w: 12, h: 3 }, { id: "b", w: 6, h: 5, type: "pie" }]);
    expect(cleanBoard("nada")).toEqual([]);
  });
  test("un módulo nuevo aparece al final y uno que ya no existe se olvida", () => {
    const modules = [{ id: "a", w: 6, h: 5 }, { id: "b", w: 6, h: 5 }, { id: "c", w: 4, h: 5 }];
    expect(layoutOf(modules, [{ id: "b", w: 12, h: 4 }, { id: "viejo", w: 3, h: 3 }]).map((x) => x.id)).toEqual(["b", "a", "c"]);
  });
  test("mover no pierde ni repite módulos", () => {
    const items = ["a", "b", "c"].map((id) => ({ id, w: 4, h: 4 }));
    expect(moveItem(items, "a", 2).map((x) => x.id)).toEqual(["b", "c", "a"]);
    expect(moveItem(items, "a", 9)).toBe(items);
  });
});
describe("gráficas", () => {
  test("un porcentaje nunca se ofrece como pastel", () => { expect(typesFor({ nature: "rate" })).not.toContain("pie"); expect(typesFor({ nature: "compare" })).not.toContain("stacked"); });
  test("juntar días conserva el total", () => {
    const rows = days(30), sum = (r: ChartRow[]) => r.reduce((n, x) => n + x.values[0], 0);
    expect(sum(byWeeks(rows, false))).toBe(sum(rows));
    expect(sum(byWeekdays(rows, String))).toBe(sum(rows));
    expect(byWeekdays(rows, String)[0].values).toEqual([1 + 8 + 15 + 22 + 29]);
  });
  test("con muchas partes, el resto va en Otros sin perder nada", () => {
    const rows = days(12), out = slices(rows, "Otros");
    expect(out).toHaveLength(7);
    expect(out.at(-1)).toMatchObject({ key: "_other", label: "Otros" });
    expect(out.reduce((n, x) => n + x.value, 0)).toBe(78);
  });
});
