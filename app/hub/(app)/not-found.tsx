import { Message } from "@/components/hub/message";
import { requireViewer } from "@/lib/data";
import { hubStrings } from "@/lib/i18n/hub";

export default async function HubNotFound() {
  const t = hubStrings[(await requireViewer()).preference.lang];
  return <Message code="404" title={t.notFound.title} text={t.notFound.text} back={t.noAccess.back} />;
}
