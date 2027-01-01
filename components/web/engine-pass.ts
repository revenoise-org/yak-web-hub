import { findRate, readPrice } from "@/lib/web/engine";

/**
 * Lleva el motor de Cloudbeds de su catálogo a los datos del huésped, con la habitación que ya se eligió en nuestra página.
 * Toca los mismos botones que tocaría la persona. Ante cualquier duda (no está la tarifa, no cabe la gente, el total no es
 * el prometido) se detiene y queda a la vista la lista del motor. Nunca lee ni escribe los datos del huésped.
 */
export interface Pick { /** Número de la habitación en Cloudbeds. */ type: string; name: string; night: number; shared: boolean; people: number; /** Con impuestos. Sin él no se compara. */ pay?: number }

const byId = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
export const guestForm = (engine: HTMLElement) => engine.querySelector<HTMLElement>('input[name="firstName"]');
export const roomCard = (engine: HTMLElement | null, type: string) => (/^\d+$/.test(type) ? engine?.querySelector<HTMLElement>(`.cb-accommodation-card-${type}`) ?? null : null);
export const unfold = (card: HTMLElement | null) => { const fold = card?.querySelector<HTMLElement>('[id^="accordion-button"]'); if (fold?.getAttribute("aria-expanded") === "false") fold.click(); };
export const ratesIn = (card: HTMLElement) => [...card.querySelectorAll<HTMLElement>('[data-testid^="rate-plan-"].cb-rate-plan')].map((r) => ({ id: r.dataset.testid!, name: r.querySelector(".cb-rate-plan-title-text")?.textContent ?? "", price: r.querySelector(".cb-rate-plan-price")?.textContent ?? "" }));

export async function passRoom(engine: HTMLElement, pick: Pick, signal: AbortSignal): Promise<boolean> {
  async function until<T>(look: () => T | null | undefined | false, ms: number): Promise<T | null> {
    for (const end = Date.now() + ms; Date.now() < end && !signal.aborted; await new Promise((r) => setTimeout(r, 60))) { const found = look(); if (found) return found; }
    return null;
  }
  /** Toca y espera. Recién pintado, el motor a veces ignora el toque: se repite solo si sigue sin pasar nada. */
  async function press<T>(button: () => HTMLElement | null | undefined, look: () => T | null | undefined | false): Promise<T | null> {
    for (let i = 0; i < 4 && !signal.aborted; i++) { const done = look(); if (done) return done; button()?.click(); const found = await until(look, 1500); if (found) return found; }
    return null;
  }
  const cart = () => byId("shopping-cart-banner-grand-total") ?? byId("shopping-cart-summary-grand-total") ?? byId("shopping-cart-grand-total");
  /** Lo que suma el motor. Vacío o en ceros: todavía no hay nada agregado. */
  const total = () => readPrice(cart()?.textContent ?? "") || 0;
  const isRight = () => total() > 0 && (pick.pay === undefined || Math.abs(total() - pick.pay) <= 1);
  const toForm = async () => {
    if (!(await until(isRight, 5000))) return false;
    return !!(await press(() => byId("shopping-cart-banner-confirm-button") ?? byId("shopping-cart-confirm-button"), () => guestForm(engine)));
  };
  /** Sube o baja un contador del motor hasta la cantidad. */
  const count = async (rate: string, what: "quantity" | "adults", n: number) => {
    const part = (s: string) => document.querySelector<HTMLInputElement & HTMLButtonElement>(`[data-testid$="${rate}-${what}-${s}"]`), now = () => Number(part("input")?.value);
    for (let i = 0; i < 20 && now() !== n; i++) { const old = now(), button = part(now() < n ? "plus-button" : "minus-button"); if (!button || button.disabled) return false; button.click(); if (!(await until(() => now() !== old, 800))) return false; }
    return now() === n;
  };

  await until(() => guestForm(engine) ?? (roomCard(engine, pick.type) && engine.querySelector(".cb-rate-plan")), 10_000);
  if (guestForm(engine)) return true;
  // Regresó con la misma elección: ya está agregada.
  if (total()) return toForm();
  const card = roomCard(engine, pick.type);
  unfold(card);
  const rate = card && (await until(() => findRate(ratesIn(card), pick), 2000)), plan = rate && /^rate-plan-([\d-]+)$/.exec(rate.id)?.[1];
  if (!plan) return false;
  const confirm = "guestselector-popover-confirm-button";
  // El carrito sale en ceros en cuanto se agrega algo: con él a la vista no se vuelve a tocar, para no agregar dos.
  if (!(await press(() => byId(rate.id)?.querySelector<HTMLElement>("button.cb-select-button"), () => byId(confirm) ?? cart()))) return false;
  if (byId(confirm)) {
    const fits = (await count(plan, "quantity", pick.shared ? pick.people : 1)) && (!document.querySelector(`[data-testid$="${plan}-adults-input"]`) || (await count(plan, "adults", pick.people)));
    if (!fits) { byId("guestselector-popover-cancel-button")?.click(); return false; }
    await press(() => byId(confirm), () => !byId(confirm));
  }
  return toForm();
}
