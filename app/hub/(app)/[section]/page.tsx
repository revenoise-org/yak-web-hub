import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Cover } from "@/components/hub/cover";
import { Message } from "@/components/hub/message";
import { PageCards } from "@/components/hub/page-cards";
import { requireViewer } from "@/lib/data";
import { getAppearance } from "@/lib/data/look";
import { coverPhoto } from "@/lib/hub/appearance";
import { hubPages, sectionPath, sectionsFor, type GroupId } from "@/lib/hub/pages";
import { hubStrings } from "@/lib/i18n/hub";

type Props = { params: Promise<{ section: string }> };
const GROUPS = new Set(hubPages.flatMap((p) => p.group ?? []));

async function open({ params }: Props) {
  const viewer = await requireViewer(), { section } = await params, t = hubStrings[viewer.preference.lang];
  const id = [...GROUPS].find((g) => sectionPath(g) === `/${section}`) as GroupId | undefined;
  const off = sectionsFor({ ...viewer, off: undefined }).some((s) => s.id === id), closed = off ? { title: t.modules.closedTitle, text: t.modules.closed } : t.noAccess;
  return { viewer, t, id, closed, pages: sectionsFor(viewer).find((s) => s.id === id)?.pages };
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  const { t, id, closed, pages } = await open(props);
  return { title: !id ? t.notFound.title : pages ? t.groups[id] : closed.title };
}

/** Inicio de cada sección: su portada y una ficha por pantalla permitida. */
export default async function SectionPage(props: Props) {
  const { viewer, t, id, closed, pages } = await open(props);
  if (!id) notFound();
  if (!pages) return <Message title={closed.title} text={closed.text} back={t.noAccess.back} />;
  return (
    <div className="flex flex-col gap-6">
      <Cover photo={coverPhoto(await getAppearance(), id)!} title={t.groups[id]} text={t.groupAbout[id]} />
      <PageCards pages={pages} stars={viewer.preference.favorites ?? []} t={t} group={false} />
    </div>
  );
}
