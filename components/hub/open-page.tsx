import { Message } from "@/components/hub/message";
import { requireViewer } from "@/lib/data";
import { canOpen, hubPages, type HubPageId } from "@/lib/hub/pages";
import { hubStrings } from "@/lib/i18n/hub";

/** Primera línea de cada pantalla: si hay `denied`, regrésalo y no leas nada más. */
export async function openPage(id: HubPageId) {
  const viewer = await requireViewer();
  const { lang } = viewer.preference;
  const t = hubStrings[lang];
  const allowed = canOpen(viewer, hubPages.find((p) => p.id === id)!);
  return {
    viewer, lang, t, title: allowed ? t.pages[id] : t.noAccess.title,
    denied: allowed ? null : <Message title={t.noAccess.title} text={t.noAccess.text} back={t.noAccess.back} />,
  };
}
