import { BrandLogo } from "@/components/brand-logo";

/** Portada provisional. La landing se construye en la fase 2. */
export default function WebHome() {
  return (
    <main className="flex min-h-dvh flex-col justify-between gap-16 bg-laguna p-6 text-noche sm:p-12">
      <BrandLogo />
      <div>
        <h1 className="max-w-4xl text-6xl leading-none sm:text-8xl">Where stories begin.</h1>
        <p className="mt-6 max-w-md text-lg">A social hostel on the lagoon in Bacalar. Our new website is on its way.</p>
      </div>
      <p>Boulevard Costero de Bacalar, Manzana 2, entre Calle 24 y 26, Centro, 77930 Bacalar, Q.R.</p>
    </main>
  );
}
