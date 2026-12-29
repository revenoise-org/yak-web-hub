import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function WebNotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-start justify-center gap-4 p-6">
      <h1 className="text-4xl">We can’t find that page</h1>
      <p className="text-lg text-muted-foreground">It may have moved. Head back to the start and try again.</p>
      <Button asChild><Link href="/">Go home</Link></Button>
    </main>
  );
}
