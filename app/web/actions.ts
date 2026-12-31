"use server";

import { headers } from "next/headers";
import { createTableReservation } from "@/lib/data/web";
import { createLimiter } from "@/lib/rate-limit";
import { todayInCancun } from "@/lib/web/booking";
import { readTableForm, type TableField } from "@/lib/web/table-form";

const allow = createLimiter(5, 10 * 60_000);

export type TableState = { status: "idle" | "ok" | "invalid" | "busy" | "failed"; errors?: TableField[]; values?: Record<string, string> };

export async function requestTable(_: TableState, form: FormData): Promise<TableState> {
  const values = Object.fromEntries([...form].filter((e): e is [string, string] => typeof e[1] === "string" && !e[0].startsWith("$")));
  // Campo invisible para personas: si viene lleno, es un robot.
  if (form.get("website")) return { status: "ok" };
  const { data, errors } = readTableForm(form, todayInCancun());
  if (!data) return { status: "invalid", errors, values };
  // En internet no se guardan datos de visitantes hasta abrirlo: faltan respaldos y cerrar las pruebas de acceso.
  if (process.env.VERCEL && process.env.YAK_TABLES_OPEN !== "true") return { status: "failed", values };
  if (!allow((await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local")) return { status: "busy", values };
  try {
    await createTableReservation(data);
    return { status: "ok" };
  } catch (error) {
    console.error("No se pudo guardar la solicitud de mesa", error);
    return { status: "failed", values };
  }
}
