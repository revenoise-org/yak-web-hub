"use client";

import { useEffect } from "react";
import { client } from "@/client";
import type { WebStrings } from "@/lib/i18n/web";
import { heardOptions } from "@/lib/web/heard";

const FIELD = client.business.heardField, INPUT = `input[name="${FIELD}"]`;

/** El motor escribe su propio estado al recibir el evento; con asignar el valor no se entera. */
function write(input: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
  for (const type of ["input", "change"]) input.dispatchEvent(new Event(type, { bubbles: true }));
}

/**
 * Cloudbeds solo sabe preguntar "cómo nos conociste" con un cuadro de texto. Encima se pone una lista del tamaño del recuadro,
 * que escribe la opción en ese cuadro: el borde, el asterisco y el aviso de obligatorio siguen siendo los del motor.
 * Si el campo cambia de nombre, queda el cuadro de texto.
 */
export function HeardList({ engine, t }: { engine: React.RefObject<HTMLDivElement | null>; t: WebStrings["flow"] }) {
  useEffect(() => {
    if (!FIELD) return;
    const put = () => {
      const input = engine.current?.querySelector<HTMLInputElement>(INPUT), box = input?.parentElement;
      if (!input || !box) return;
      let list = box.querySelector<HTMLSelectElement>("select[data-heard]");
      if (!list) {
        list = document.createElement("select");
        list.dataset.heard = "";
        list.required = true;
        list.setAttribute("aria-label", t.heard);
        list.append(new Option(t.heardPick, ""), ...heardOptions(t).map((o) => new Option(o.text, o.value)));
        const made = list;
        made.addEventListener("change", () => write(input, made.value));
        input.tabIndex = -1;
        input.setAttribute("aria-hidden", "true");
        // Cuando falta la respuesta, el motor lleva a la persona a su cuadro.
        input.addEventListener("focus", () => made.focus());
        box.append(made);
      }
      if (list.value !== input.value) list.value = input.value;
    };
    put();
    const timer = setInterval(put, 300);
    return () => clearInterval(timer);
  }, [engine, t]);
  if (!FIELD) return null;
  const list = "select[data-heard]", label = `label[for="guest-form-${FIELD}-input"]`;
  return (
    <style>{`
      div:has(> div > div > ${list}){position:relative}
      div:has(> div > ${list}),div:has(> ${list}){position:static!important}
      :has(> ${list}) > ${INPUT}{color:transparent!important}
      ${list}{position:absolute;inset:0;width:100%;height:100%;padding:1.25rem 2.5rem 0 .8rem!important;appearance:none;border-radius:8px;font-size:1rem;cursor:pointer;background:no-repeat right 1rem center/.8rem url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none' stroke='%23555' stroke-width='2'%3E%3Cpath d='m1 1 5 5 5-5'/%3E%3C/svg%3E")}
      ${list}:focus-visible{outline:3px solid var(--color-laguna);outline-offset:1px}
      ${label}{font-size:0!important;pointer-events:none}
      ${label}::before{content:${JSON.stringify(`${t.heard} *`)};font-size:12.25px;padding-left:.75rem}
    `}</style>
  );
}
