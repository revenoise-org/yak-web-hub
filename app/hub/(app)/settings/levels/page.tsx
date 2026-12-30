import type { Metadata } from "next";
import { openPage } from "@/components/hub/open-page";
import { Tabs } from "@/components/hub/tabs";
import { LevelForm } from "@/components/hub/settings/tools";
import { listLevels } from "@/lib/data/settings";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("settings_levels")).title });

export default async function LevelsPage({ searchParams }: { searchParams: Promise<{ l?: string }> }) {
  const { denied, t: all } = await openPage("settings_levels");
  if (denied) return denied;
  const t = all.settings, { levels } = await listLevels(), { l } = await searchParams;
  const level = levels.find((x) => x.id === l) ?? levels.find((x) => x.id === "admin_yak")!;
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-3xl">{all.pages.settings_levels}</h1><p className="mt-2 text-muted-foreground">{t.levelsIntro} {t.onlyAdmin}</p>
      <Tabs label={t.level} items={levels.map((x) => ({ href: `/settings/levels?l=${x.id}`, label: all.levels[x.id], active: x.id === level.id }))} />
      {level.id === "super_admin" ? <p>{t.locked}</p> : <LevelForm key={level.id} level={level} t={all} />}
    </div>
  );
}
