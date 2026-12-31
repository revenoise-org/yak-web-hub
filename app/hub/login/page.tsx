import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { signIn, signInWithGoogle, signOut } from "@/app/hub/actions";
import { HubMark } from "@/components/hub/hub-mark";
import { LangButton } from "@/components/hub/controls";
import { LinkForm } from "@/components/hub/link-form";
import { Message } from "@/components/hub/message";
import type { HubLang } from "@/lib/data/types";
import { demoAccessAllowed, getCookieLang, getViewer, listDemoUsers } from "@/lib/data";
import { getAppearance } from "@/lib/data/look";
import { accountId, googleReady } from "@/lib/data/session";
import { coverPhoto } from "@/lib/hub/appearance";
import { hubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";
import { usesBase } from "@/lib/supabase/env";
import { Button } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  return { title: hubStrings[await getCookieLang()].login.title };
}

/** Entrada real, con la base conectada. */
async function RealLogin({ badLink }: { badLink: boolean }) {
  const lang = await getCookieLang(), t = hubStrings[lang].login;
  const waiting = !!(await accountId());
  const google = !waiting && (await googleReady());
  return (
    <Frame lang={lang} title={waiting ? t.waitingTitle : t.title} intro={waiting ? t.waiting : t.real}>
      {waiting ? (
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild><a href="/auth/callback">{t.retry}</a></Button>
          <form action={signOut}><Button variant="outline">{t.other}</Button></form>
        </div>
      ) : (
        <>
          {badLink && <p role="alert" className="mt-4 font-medium text-destructive">{t.badLink}</p>}
          {google && <><form action={signInWithGoogle} className="mt-5"><Button className="w-full">{t.google}</Button></form><p className="mt-4 text-center text-sm">{t.or}</p></>}
          <LinkForm t={t} />
        </>
      )}
    </Frame>
  );
}

async function Frame({ lang, title, intro, children }: { lang: HubLang; title: string; intro: string; children: React.ReactNode }) {
  const look = await getAppearance(), photo = coverPhoto(look, "login");
  return (
    <main className="relative isolate min-h-dvh bg-laguna px-4 py-8 text-noche sm:py-16">
      {photo && <><img src={photo.src} alt="" className="fixed inset-0 -z-10 size-full object-cover" style={{ objectPosition: photo.position }} /><div className="fixed inset-0 -z-10 bg-noche/45" /></>}
      <div className="mx-auto max-w-md">
        <div className={cn("mb-6 flex items-center justify-between gap-4", photo && "text-espuma")}>
          <HubMark brand={look.brand} tone={photo ? "dark" : "light"} className="h-12" />
          <LangButton lang={lang} />
        </div>
        <div className="rounded-xl bg-espuma p-6">
          <h1 className="text-3xl">{title}</h1>
          <p className="mt-2">{intro}</p>
          {children}
        </div>
      </div>
    </main>
  );
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getViewer()) redirect("/");
  if (usesBase()) return <RealLogin badLink={(await searchParams).error === "link"} />;
  const lang = await getCookieLang();
  const t = hubStrings[lang];
  if (!(await demoAccessAllowed())) {
    return <main className="p-6"><Message {...t.loginUnavailable} /></main>;
  }
  const users = await listDemoUsers();
  return (
    <Frame lang={lang} title={t.login.title} intro={t.login.intro}>
          <form action={signIn} className="mt-5 flex flex-col divide-y border-y">
            {users.map((u) => (
              <button key={u.id} name="userId" value={u.id} className="flex min-h-14 items-center gap-3 px-2 py-2 text-left hover:bg-agua">
                <span className="flex-1">
                  <span className="block font-semibold">{t.levels[u.levelId]}</span>
                  <span className="block text-sm">{u.firstName}{u.overrides && `, ${t.login.exception}`}</span>
                </span>
                <ChevronRight aria-hidden className="size-5" />
              </button>
            ))}
          </form>
          <p className="mt-4 text-sm">{t.demoNote}</p>
    </Frame>
  );
}
