import { Message } from "@/components/hub/message";
import { requireViewer } from "@/lib/data";
import { isOff } from "@/lib/hub/modules";
import { canOpen, hubPages, type HubPageId } from "@/lib/hub/pages";
import { hubStrings } from "@/lib/i18n/hub";

/** Primera línea de cada pantalla: si hay `denied`, regrésalo y no leas nada más. */
export async function openPage(id: HubPageId) {
  const viewer = await requireViewer();
  const { lang } = viewer.preference;
  const t = hubStrings[lang];
  const page = hubPages.find((p) => p.id === id)!, allowed = canOpen(viewer, page), off = isOff(viewer.off, id, page.group);
  const reason = off ? { title: t.modules.closedTitle, text: t.modules.closed } : t.noAccess;
  return {
    viewer, lang, t, title: allowed ? t.pages[id] : reason.title,
    denied: allowed ? null : <Message title={reason.title} text={reason.text} back={t.noAccess.back} />,
  };
}
