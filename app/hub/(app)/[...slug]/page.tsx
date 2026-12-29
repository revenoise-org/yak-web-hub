import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Message } from "@/components/hub/message";
import { requireViewer } from "@/lib/data";
import { canOpen, pageForPath } from "@/lib/hub/pages";
import { hubStrings } from "@/lib/i18n/hub";
import { access } from "@/lib/permissions/check";
import { ACTIONS } from "@/lib/permissions/types";

type Props = { params: Promise<{ slug: string[] }> };

async function load({ params }: Props) {
  const viewer = await requireViewer();
  const page = pageForPath(`/${(await params).slug.join("/")}`);
  const t = hubStrings[viewer.preference.lang];
  return { viewer, page, t, allowed: !!page && canOpen(viewer, page) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { page, t, allowed } = await load(props);
  return { title: !page ? t.notFound.title : allowed ? t.pages[page.id] : t.noAccess.title };
}

/** Pantallas que se construyen en fases siguientes. Cada una tendrá su propia carpeta y dejará de pasar por aquí. */
export default async function PendingPage(props: Props) {
  const { viewer, page, t, allowed } = await load(props);
  if (!page) notFound();
  if (!allowed) return <Message title={t.noAccess.title} text={t.noAccess.text} back={t.noAccess.back} />;

  const actions = ACTIONS.filter((a) => access(viewer, page.section, a) !== "none");
  const scope = access(viewer, page.section, page.action);
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4">
      <h1 className="text-3xl">{t.pages[page.id]}</h1>
      <div className="rounded-xl bg-secondary p-6">
        <p className="font-semibold">{t.pending.text} {page.phase}.</p>
        <p className="mt-1 text-muted-foreground">
          {t.pending.can}: {actions.map((a) => t.actions[a]).join(", ")}
          {scope !== "all" && scope !== "none" && ` (${t.scopes[scope]})`}.
        </p>
      </div>
    </div>
  );
}
