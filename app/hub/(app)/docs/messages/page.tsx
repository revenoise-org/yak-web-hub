import type { Metadata } from "next";
import { CopyValue } from "@/components/ui/copy";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { listMessages } from "@/lib/data/docs";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("messages")).title });

/** Respuestas listas para copiar. Siguen el permiso de Links. */
export default async function MessagesPage() {
  const { denied, t, lang } = await openPage("messages");
  if (denied) return denied;
  const { messages, can } = await listMessages();
  return (
    <RecordManager form="message" view="cards" lang={lang} t={t} can={can} duplicate={["title"]} newLabel={t.agenda.newRecord.message}
      columns={[{ key: "message", label: t.fields.message, bare: true }]}
      rows={messages.map(({ id, ...m }) => ({
        id, title: m.title, values: m, find: [m.message],
        cells: { message: <div className="flex h-full flex-col items-start gap-3"><p className="w-full flex-1 wrap-anywhere whitespace-pre-line">{m.message}</p><CopyValue value={m.message} name={m.title} label={t.shell.copy} done={t.shell.copied} failed={t.shell.copyFailed} button /></div> },
      }))} />
  );
}
