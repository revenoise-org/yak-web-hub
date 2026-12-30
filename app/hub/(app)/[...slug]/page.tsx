import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireViewer } from "@/lib/data";
import { hubStrings } from "@/lib/i18n/hub";

export const generateMetadata = async (): Promise<Metadata> => ({ title: hubStrings[(await requireViewer()).preference.lang].notFound.title });

/** Cualquier dirección que no es una pantalla: "Esta página no existe", dentro del Hub. */
export default async function UnknownPage() {
  await requireViewer();
  notFound();
}
