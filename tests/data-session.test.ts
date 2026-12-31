import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { as, freshData } from "./setup";

vi.mock("next/headers", async () => (await import("./mocks")).mocks.headers);
vi.mock("next/cache", async () => (await import("./mocks")).mocks.cache);
vi.mock("next/navigation", async () => (await import("./mocks")).mocks.navigation);

let session: typeof import("@/lib/data/session"), settings: typeof import("@/lib/data/settings");
beforeEach(async () => { freshData(); session = await import("@/lib/data/session"); settings = await import("@/lib/data/settings"); });

/** Una cuenta que ya entró con Google o con el enlace. En la base existe primero en Supabase. */
async function account(email: string, name?: string) {
  const id = randomUUID();
  await settings.listPeople();
  const base = (globalThis as { yakBase?: Promise<PGlite> }).yakBase;
  if (base) await (await base).query("insert into auth.users (id) values ($1)", [id]);
  return { id, email, ...(name && { name }) };
}

describe("entrada por invitación", () => {
  test("sin invitación nadie entra", async () => {
    expect(await session.mayEnter("nadie@example.com")).toBe(false);
    expect(await session.admit(await account("nadie@example.com"))).toBeNull();
  });
  test("con invitación entra cualquier correo, con el nivel que le dieron, y una sola vez", async () => {
    await settings.invite("Nueva@Example.com", "volunteer");
    expect(await session.mayEnter(" nueva@example.com")).toBe(true);
    const me = await account("NUEVA@example.com", "Ana Inventada Dos");
    expect(await session.admit(me)).toMatchObject({ firstName: "Ana", lastName: "Inventada Dos", email: "nueva@example.com", levelId: "volunteer", active: true });
    const { users, invitations } = await settings.listPeople();
    expect(users.filter((u) => u.email === "nueva@example.com")).toHaveLength(1);
    expect(invitations[0].acceptedAt).toBeTruthy();
    // Vuelve a entrar con su cuenta; otra cuenta con el mismo correo, no.
    expect(await session.admit(me)).not.toBeNull();
    expect(await session.admit(await account("nueva@example.com"))).toBeNull();
  });
  test("una invitación cancelada o vencida no sirve", async () => {
    await settings.invite("a@example.com", "staff");
    await settings.cancelInvitation((await settings.listPeople()).invitations[0].id);
    expect(await session.admit(await account("a@example.com"))).toBeNull();
    await settings.invite("b@example.com", "staff");
    const late = await account("b@example.com");
    vi.useFakeTimers({ now: Date.now() + 8 * 864e5, toFake: ["Date"] });
    try { expect(await session.mayEnter("b@example.com")).toBe(false); expect(await session.admit(late)).toBeNull(); } finally { vi.useRealTimers(); }
  });
  test("a quien le quitan el acceso no vuelve a entrar", async () => {
    await settings.invite("c@example.com", "staff");
    const me = await account("c@example.com"), user = (await session.admit(me))!;
    as("super"); await settings.saveUser(user.id, { active: false });
    expect(await session.mayEnter("c@example.com")).toBe(false);
    expect(await session.admit(me)).toBeNull();
  });
});
