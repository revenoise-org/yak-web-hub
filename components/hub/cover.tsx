import type { Photo } from "@/lib/hub/appearance";
import { cn } from "@/lib/utils";

/** Portada con foto: el saludo de Home y el inicio de cada sección. */
export function Cover({ photo, over, title, text, large }: { photo: Photo; over?: string; title: string; text: string; large?: boolean }) {
  return (
    <section className={cn("relative isolate flex items-end overflow-hidden rounded-xl bg-noche text-espuma", large ? "min-h-64 sm:min-h-72" : "min-h-44 sm:min-h-52")}>
      <img src={photo.src} alt="" className="absolute inset-0 -z-10 size-full object-cover" style={{ objectPosition: photo.position }} /><div className="absolute inset-0 -z-10 bg-linear-to-t from-noche via-noche/60 to-transparent" />
      <div className="min-w-0 p-6 sm:p-10">{over && <p className="text-sm">{over}</p>}<h2 className={cn("leading-tight font-extrabold break-words", large ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl")}>{title}</h2><p className="mt-1 text-pretty">{text}</p></div>
    </section>
  );
}
