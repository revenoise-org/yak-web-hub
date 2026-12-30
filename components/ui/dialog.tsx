"use client";

import { X } from "lucide-react";
import { Dialog as Radix } from "radix-ui";
import { cn } from "@/lib/utils";
import { Button } from "./button";

/** Ventana al centro. Se cierra con Escape, con la X o al tocar fuera. */
export function Dialog({ open, onOpenChange, title, description, closeLabel, children, wide }: {
  open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: string; /** Si viene, muestra la X. */ closeLabel?: string; children: React.ReactNode; wide?: boolean;
}) {
  return (
    <Radix.Root open={open} onOpenChange={onOpenChange}>
      <Radix.Portal>
        <Radix.Overlay className="fixed inset-0 z-50 bg-noche/50 duration-150 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Radix.Content {...(!description && { "aria-describedby": undefined })} className={cn("fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-popover p-5 text-popover-foreground shadow-xl ring-1 ring-foreground/10 duration-150 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 sm:p-6", wide ? "max-w-2xl" : "max-w-md")}>
          <div className={cn("mb-4", closeLabel && "pr-10")}>
            <Radix.Title className="text-lg leading-snug break-words">{title}</Radix.Title>
            {description && <Radix.Description className="mt-0.5 text-sm text-muted-foreground">{description}</Radix.Description>}
          </div>
          {closeLabel && <Radix.Close asChild><Button type="button" variant="ghost" size="icon-sm" aria-label={closeLabel} className="absolute top-3 right-3 text-muted-foreground"><X aria-hidden /></Button></Radix.Close>}
          {children}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
/** Pie de una ventana: acciones a la derecha, separadas por una línea. */
export function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("-mx-5 mt-6 -mb-5 flex flex-wrap items-center justify-end gap-2 border-t bg-muted/50 px-5 py-3 sm:-mx-6 sm:-mb-6 sm:px-6", className)} {...props} />;
}
