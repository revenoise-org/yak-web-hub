"use client";

import { useActionState, useEffect, useRef } from "react";
import { requestTable, type TableState } from "@/app/web/actions";
import type { WebStrings } from "@/lib/i18n/web";
import type { TableField, TableRules } from "@/lib/web/table-form";
import { useToday } from "./booking-bar";
import { webButton } from "./button";

export function TableForm({ t, preview, rules }: { t: WebStrings["form"]; preview: boolean; rules: TableRules }) {
  const [state, action, pending] = useActionState<TableState, FormData>(requestTable, { status: "idle" });
  const today = useToday();
  const message = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state.status !== "idle") message.current?.focus(); }, [state]);

  if (state.status === "ok") return <p ref={message} tabIndex={-1} role="status" className="rounded-xl bg-agua p-6 text-lg font-medium">{t.ok}</p>;

  const has = (f: TableField) => state.errors?.includes(f);
  const field = (name: string, error?: TableField) => ({
    name, defaultValue: state.values?.[name], "aria-invalid": error && has(error) ? true : undefined, "aria-describedby": error && has(error) ? `error-${error}` : undefined,
    className: "mt-1 block h-12 w-full min-w-0 rounded-lg border border-input bg-espuma px-3 text-base aria-invalid:border-2 aria-invalid:border-destructive",
  });
  const error = (f: TableField) => has(f) && <span id={`error-${f}`} className="mt-1 block text-sm font-medium text-destructive">{t.errors[f].replace("{max}", String(rules.max))}{f === "time" && rules.from && `: ${rules.from} - ${rules.until}`}</span>;
  const optional = <span className="font-normal"> ({t.optional})</span>;

  return (
    <form key={JSON.stringify(state)} action={action} noValidate className="grid grid-cols-2 gap-4 font-medium sm:grid-cols-6">
      {state.status !== "idle" && <p ref={message} tabIndex={-1} role="alert" className="col-span-full rounded-lg bg-arena p-3">{t[state.status]}</p>}
      <label className="col-span-full">{t.name}<input {...field("name", "name")} autoComplete="name" maxLength={100} required />{error("name")}</label>
      <label className="col-span-2 sm:col-span-3">{t.phone}<input {...field("phone", "contact")} type="tel" autoComplete="tel" maxLength={30} /></label>
      <label className="col-span-2 sm:col-span-3">{t.email}<input {...field("email", "contact")} type="email" autoComplete="email" maxLength={200} /></label>
      <p className="col-span-full -mt-2 text-sm font-normal">{t.contactHint} {error("contact")}</p>
      <label className="col-span-2">{t.date}<input {...field("date", has("day") ? "day" : "date")} type="date" min={today || undefined} required />{error("date") || error("day")}</label>
      <label className="sm:col-span-2">{t.time}<input {...field("time", "time")} type="time" required />{error("time") || (rules.from && <span className="mt-1 block text-sm font-normal">{t.hours}: {rules.from} - {rules.until}</span>)}</label>
      <label className="sm:col-span-2">{t.people}<input {...field("people", "people")} type="number" inputMode="numeric" min={1} max={rules.max} required />{error("people")}</label>
      <label className="col-span-full">{t.notes}{optional}<textarea {...field("notes")} rows={3} maxLength={1000} className="mt-1 block w-full rounded-lg border border-input bg-espuma p-3 text-base" /></label>
      <div aria-hidden className="absolute -left-[9999px]"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <button disabled={pending || preview} className={webButton("dark", "col-span-full justify-self-start disabled:opacity-60")}>{pending ? t.sending : t.send}</button>
    </form>
  );
}
