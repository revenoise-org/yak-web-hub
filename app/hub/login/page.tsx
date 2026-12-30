import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { signIn } from "@/app/hub/actions";
import { BrandLogo } from "@/components/brand-logo";
import { LangButton } from "@/components/hub/controls";
import { Message } from "@/components/hub/message";
import { demoAccessAllowed, getCookieLang, getViewer, listDemoUsers } from "@/lib/data";
import { hubStrings } from "@/lib/i18n/hub";

export async function generateMetadata(): Promise<Metadata> {
  return { title: hubStrings[await getCookieLang()].login.title };
}

export default async function LoginPage() {
  if (await getViewer()) redirect("/");
  const lang = await getCookieLang();
  const t = hubStrings[lang];
  if (!(await demoAccessAllowed())) {
    return <main className="p-6"><Message {...t.loginUnavailable} /></main>;
  }
  const users = await listDemoUsers();
  return (
    <main className="min-h-dvh bg-laguna px-4 py-8 text-noche sm:py-16">
      <div className="mx-auto max-w-md">
        <div className="mb-6 flex items-center justify-between gap-4">
          <BrandLogo mark className="h-12" />
          <LangButton lang={lang} />
        </div>
        <div className="rounded-xl bg-espuma p-6">
          <h1 className="text-3xl">{t.login.title}</h1>
          <p className="mt-2">{t.login.intro}</p>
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
        </div>
      </div>
    </main>
  );
}
