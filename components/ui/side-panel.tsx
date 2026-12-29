"use client";

import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { cn } from "@/lib/utils";
import { Button } from "./button";

/** Panel que entra por un lado: menú y Wall en pantallas chicas. */
export function SidePanel({
  trigger, title, closeLabel, side, open, onOpenChange, children,
}: {
  trigger: React.ReactNode; title: string; closeLabel: string; side: "left" | "right";
  open: boolean; onOpenChange: (open: boolean) => void; children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-noche/50" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            "fixed inset-y-0 z-50 flex w-[85%] max-w-sm flex-col overscroll-contain bg-popover text-popover-foreground shadow-xl duration-200 data-[state=open]:animate-in",
            side === "left" ? "left-0 data-[state=open]:slide-in-from-left" : "right-0 data-[state=open]:slide-in-from-right",
          )}
        >
          <div className="flex items-center justify-between border-b py-2 pr-2 pl-4">
            <Dialog.Title className="text-lg">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label={closeLabel}><X aria-hidden /></Button>
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
