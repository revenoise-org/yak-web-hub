import Image from "next/image";
import type { MediaFile, Scene as SceneName } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { Scene } from "./scene";

/** Foto del editor o, si no hay, un dibujo de la marca. El contenedor define el tamaño, así la página no brinca. */
export function Picture({ file, scene = "lagoon", alt = "", sizes, priority, className }: {
  file?: MediaFile; scene?: SceneName; alt?: string; sizes: string; priority?: boolean; className?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-laguna", className)}>
      {file?.kind === "image"
        ? <Image src={file.url} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
        : <Scene name={scene} />}
    </div>
  );
}
