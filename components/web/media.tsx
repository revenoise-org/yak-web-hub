import Image from "next/image";
import type { MediaFile, Scene as SceneName } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { Scene } from "./scene";

/** Foto del editor o, si no hay, un dibujo de la marca. El contenedor define el tamaño, así la página no brinca. */
export function Picture({ file, scene = "lagoon", alt = "", sizes, priority, drift, className, "data-edit": edit }: {
  file?: MediaFile; scene?: SceneName; alt?: string; sizes: string; priority?: boolean; /** La foto se mueve un poco al bajar. Solo para la portada. */ drift?: boolean; className?: string; /** Marca del editor. */ "data-edit"?: string;
}) {
  return (
    <div data-edit={edit} className={cn("relative overflow-hidden bg-laguna", drift && "fx-drift", className)}>
      {file?.kind === "image"
        ? <Image src={file.url} alt={file.alt || alt} fill sizes={sizes} priority={priority} className="object-cover" />
        : <Scene name={scene} />}
    </div>
  );
}
