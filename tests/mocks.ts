import { session } from "./setup";

/** Piezas de Next que solo existen dentro de una solicitud. */
export const mocks = {
  headers: { cookies: async () => ({ get: (k: string) => (k === "yak_demo_user" ? { value: session.user } : undefined) }), headers: async () => new Headers({ host: "hub.localhost:3000" }) },
  cache: { revalidatePath: () => {}, refresh: () => {}, unstable_cache: <T>(read: T) => read },
  navigation: { redirect: () => { throw new Error("redirect"); } },
};
