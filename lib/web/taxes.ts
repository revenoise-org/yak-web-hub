/** Un impuesto o cargo que Cloudbeds suma al precio. */
export interface TaxRule { kind: "percentage" | "night" | "person" | "stay"; amount: number; /** Solo `person`. */ child: number; /** Habitaciones a las que aplica. Sin lista: todas. */ rooms?: string[] }

const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Lo que se suma a una habitación o una cama. Cada regla se redondea aparte, igual que en el resumen de Cloudbeds. */
export function taxOn(rules: TaxRule[], stay: { room: string; total: number; /** Precio de cada noche: Cloudbeds redondea el porcentaje noche por noche. */ perNight?: number[]; nights: number; adults: number; children: number }): number {
  const { room, total, perNight = [total], nights, adults, children } = stay;
  const sum = { percentage: (r: TaxRule) => perNight.reduce((all, n) => all + cents((n * r.amount) / 100), 0), night: (r: TaxRule) => r.amount * nights, person: (r: TaxRule) => (r.amount * adults + r.child * children) * nights, stay: (r: TaxRule) => r.amount };
  return cents(rules.filter((r) => !r.rooms || r.rooms.includes(room)).reduce((all, r) => all + cents(sum[r.kind](r)), 0));
}
