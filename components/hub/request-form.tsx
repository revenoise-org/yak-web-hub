"use client";

import { useActionState } from "react";
import { sendRequest, type RequestState } from "@/app/hub/web-actions";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { withUploads } from "@/lib/hub/upload";
import type { HubStrings } from "@/lib/i18n/hub";

export function RequestForm({ t }: { t: HubStrings["requests"] }) {
  const [state, action, pending] = useActionState<RequestState, FormData>(async (old, form) => {
    let ready: FormData;
    try { ready = await withUploads(form, "files", "requests"); } catch { return { error: "files", title: String(form.get("title") ?? ""), description: String(form.get("description") ?? "") }; }
    return sendRequest(old, ready);
  }, {});
  return (
    <form action={action} className="flex flex-col gap-5 font-medium">
      <label>{t.title}
        <input name="title" required maxLength={150} defaultValue={state.title} aria-invalid={state.error === "title" || undefined} className={`mt-1 ${fieldClass}`} />
        {state.error === "title" && <span role="alert" className="mt-1 block text-sm text-destructive">{t.needTitle}</span>}
      </label>
      <label>{t.description}
        <span className="block text-sm font-normal text-muted-foreground">{t.descriptionHint}</span>
        <textarea name="description" rows={6} maxLength={5000} defaultValue={state.description} className={`mt-1 ${fieldClass}`} />
      </label>
      <label>{t.files}
        <span className="block text-sm font-normal text-muted-foreground">{t.filesHint}</span>
        <input name="files" type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" aria-invalid={state.error === "files" || undefined}
          className={`mt-1 ${fieldClass} file:mr-3 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1 file:font-medium file:text-accent-foreground`} />
        {state.error === "files" && <span role="alert" className="mt-1 block text-sm text-destructive">{t.badFiles}</span>}
      </label>
      <Button disabled={pending} className="self-start">{pending ? t.sending : t.send}</Button>
    </form>
  );
}
