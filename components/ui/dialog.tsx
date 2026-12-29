"use client";

import { Dialog as Radix } from "radix-ui";
import { cn } from "@/lib/utils";

/** Ventana al centro. Se cierra con Escape o al tocar fuera. */
export function Dialog({ open, onOpenChange, title, children, wide }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <Radix.Root open={open} onOpenChange={onOpenChange}>
      <Radix.Portal>
        <Radix.Overlay className="fixed inset-0 z-40 bg-noche/50" />
        <Radix.Content aria-describedby={undefined} className={cn("fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-popover p-6 text-popover-foreground shadow-xl", wide ? "max-w-3xl" : "max-w-md")}>
          <Radix.Title className="mb-3 text-xl">{title}</Radix.Title>
          {children}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
