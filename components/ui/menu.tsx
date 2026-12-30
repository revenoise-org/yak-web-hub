"use client";

import { DropdownMenu } from "radix-ui";
import { cn } from "@/lib/utils";

/** Menú que se despliega desde un botón. Se maneja con flechas y Escape. */
export const Menu = DropdownMenu.Root;
export const MenuTrigger = DropdownMenu.Trigger;
export function MenuContent({ className, ...props }: React.ComponentProps<typeof DropdownMenu.Content>) {
  return <DropdownMenu.Portal><DropdownMenu.Content sideOffset={6} className={cn("z-50 min-w-52 rounded-xl bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-foreground/10 duration-150 data-[state=open]:animate-in data-[state=open]:fade-in-0", className)} {...props} /></DropdownMenu.Portal>;
}
export function MenuItem({ className, ...props }: React.ComponentProps<typeof DropdownMenu.Item>) {
  return <DropdownMenu.Item className={cn("flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm outline-none data-[highlighted]:bg-muted lg:min-h-9 [&_svg]:size-4 [&_svg]:shrink-0", className)} {...props} />;
}
export function MenuLabel({ className, ...props }: React.ComponentProps<typeof DropdownMenu.Label>) {
  return <DropdownMenu.Label className={cn("px-2 pt-1 pb-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase", className)} {...props} />;
}
export const MenuLine = () => <DropdownMenu.Separator className="-mx-1.5 my-1.5 h-px bg-border" />;
