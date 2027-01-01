"use server";

import { headers } from "next/headers";
import { readOffers } from "@/lib/data/house";
import { createTableReservation } from "@/lib/data/web";
import { staySearch, type OffersResult } from "@/lib/web/stay";
import { createLimiter } from "@/lib/rate-limit";
import { houseToday } from "@/lib/web/booking";
import { readTableForm, type TableField } from "@/lib/web/table-form";

const allow = createLimiter(5, 10 * 60_000), allowSearch = createLimiter(40, 10 * 60_000);
const visitor = async () => (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";

export type TableState = { status: "idle" | "ok" | "invalid" | "busy" | "failed"; errors?: TableField[]; values?: Record<string, string> };

export async function requestTable(_: TableState, form: FormData): Promise<TableState> {
  const values = Object.fromEntries([...form].filter((e): e is [string, string] => typeof e[1] === "string" && !e[0].startsWith("$")));
  // Campo invisible para personas: si viene lleno, es un robot.
  if (form.get("website")) return { status: "ok" };
  const { data, errors } = readTableForm(form, houseToday());
  if (!data) return { status: "invalid", errors, values };
  // En internet no se guardan datos de visitantes hasta abrirlo: faltan respaldos y cerrar las pruebas de acceso.
  if (process.env.VERCEL && process.env.YAK_TABLES_OPEN !== "true") return { status: "failed", values };
  if (!allow(await visitor())) return { status: "busy", values };
  try {
    await createTableReservation(data);
    return { status: "ok" };
  } catch (error) {
    console.error("No se pudo guardar la solicitud de mesa", error);
    return { status: "failed", values };
  }
}

/** Lugares y precios para unas fechas. No pide ni guarda datos de la persona. */
export async function findRooms(input: { checkIn?: unknown; checkOut?: unknown; adults?: unknown; children?: unknown }): Promise<OffersResult> {
  const search = staySearch(input ?? {}, houseToday());
  if (!search) return { status: "failed" };
  return allowSearch(await visitor()) ? readOffers(search) : { status: "busy" };
}
