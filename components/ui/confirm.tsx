"use client";

import { Button } from "./button";
import { Dialog, DialogFooter } from "./dialog";

/** Pregunta antes de borrar. */
export function Confirm({ open, onClose, onConfirm, title, text, action, cancel, busy }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; text?: string; action: string; cancel: string; busy?: boolean }) {
  return (
    <Dialog open={open} onOpenChange={onClose} title={title} description={text}>
      <DialogFooter className="mt-2"><Button type="button" variant="outline" onClick={onClose}>{cancel}</Button><Button type="button" variant="destructive" disabled={busy} onClick={onConfirm}>{action}</Button></DialogFooter>
    </Dialog>
  );
}
