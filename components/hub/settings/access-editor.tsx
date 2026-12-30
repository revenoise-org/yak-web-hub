"use client";

import { fieldClass } from "@/components/ui/field";
import type { Overrides, Scope, Section, SensitiveField } from "@/lib/permissions/types";
import { ACTIONS } from "@/lib/permissions/types";
import { editableSections, fieldChoices, sectionScopes } from "@/lib/hub/access-form";
import type { HubStrings } from "@/lib/i18n/hub";

/** Permisos por sección y datos sensibles. Con `inherit`, cada renglón puede seguir al nivel de la persona. */
export function AccessEditor({ value, onChange, inherit, t }: { value: Overrides; onChange: (v: Overrides) => void; inherit?: Overrides; t: HubStrings }) {
  const s = t.settings, sections = value.sections ?? {}, fields = value.fields ?? {};
  const set = (section: Section, grant: NonNullable<Overrides["sections"]>[Section]) => {
    const { [section]: _, ...rest } = sections;
    onChange({ ...value, sections: grant ? { ...rest, [section]: grant } : rest });
  };
  return (
    <div>
      <ul className="divide-y rounded-xl bg-card px-4 ring-1 ring-foreground/10">
        {editableSections.map((section) => {
          const own = sections[section], shown = own ?? inherit?.sections?.[section], follows = !!inherit && !own;
          const scope = sectionScopes[section];
          const actions = shown?.actions ?? [];
          return (
            <li key={section} className="py-3">
              <fieldset disabled={follows} className="flex flex-wrap items-center gap-x-5 gap-y-1"><legend className="sr-only">{t.sections[section]}</legend>
                <span aria-hidden className="w-full font-medium sm:w-56">{t.sections[section]}</span>
                {ACTIONS.map((a) => (
                  <label key={a} className={`flex min-h-11 items-center gap-2 lg:min-h-8 ${follows ? "text-muted-foreground" : ""}`}>
                    <input type="checkbox" className="size-5 accent-primary" checked={actions.includes(a)} onChange={(e) => {
                      // Quitar ver quita todo; marcar otra acción incluye ver.
                      const next = e.target.checked ? ACTIONS.filter((x) => x === a || x === "view" || actions.includes(x)) : a === "view" ? [] : actions.filter((x) => x !== a);
                      set(section, { ...shown, actions: next });
                    }} /><span className="first-letter:uppercase">{t.actions[a]}</span></label>
                ))}
                {scope && <label className="text-sm"><span className="sr-only">{s.scope}: {t.sections[section]}</span><select className={fieldClass} value={shown?.scope ?? "all"} onChange={(e) => { const { scope: _, ...grant } = { actions, ...shown }; set(section, e.target.value === "all" ? grant : { ...grant, scope: e.target.value as Scope }); }}><option value="all">{s.scopeAll}</option><option value={scope}>{t.accessLevels[scope]}</option></select></label>}
              </fieldset>
              {inherit && <Follow follows={follows} name={t.sections[section]} t={s} onChange={(f) => set(section, f ? undefined : (inherit.sections?.[section] ?? { actions: [] }))} />}
            </li>
          );
        })}
      </ul>
      <h3 className="mt-6 mb-2 text-lg">{s.sensitive}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        {(Object.keys(fieldChoices) as SensitiveField[]).map((f) => (
          <label key={f} className="text-sm font-medium">{t.sensitive[f]}
            <select className={`mt-1 ${fieldClass}`} value={fields[f] ?? (inherit ? "" : "none")} onChange={(e) => { const { [f]: _, ...rest } = fields; onChange({ ...value, fields: e.target.value ? { ...rest, [f]: e.target.value } : rest }); }}>
              {inherit && <option value="">{s.byLevel} ({t.accessLevels[inherit.fields?.[f] ?? "none"]})</option>}
              {fieldChoices[f].map((a) => <option key={a} value={a}>{t.accessLevels[a]}</option>)}</select></label>
        ))}
      </div>
    </div>
  );
}

function Follow({ follows, name, onChange, t }: { follows: boolean; name: string; onChange: (follows: boolean) => void; t: HubStrings["settings"] }) {
  return <label className="flex min-h-11 items-center gap-2 text-sm lg:min-h-8"><input type="checkbox" className="size-4 accent-primary" checked={!follows} onChange={(e) => onChange(!e.target.checked)} />{t.custom}<span className="sr-only">: {name}</span></label>;
}
