import { useEffect } from "react";

/** Avisa antes de salir con cambios sin guardar. */
export function useLeaveGuard(dirty: boolean, { leaveTitle, leaveText }: { leaveTitle: string; leaveText: string }) {
  useEffect(() => {
    if (!dirty) return;
    const unload = (e: BeforeUnloadEvent) => e.preventDefault();
    const click = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (link && link.target !== "_blank" && !e.ctrlKey && !e.metaKey && !window.confirm(`${leaveTitle}. ${leaveText}`)) { e.preventDefault(); e.stopPropagation(); }
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => { window.removeEventListener("beforeunload", unload); document.removeEventListener("click", click, true); };
  }, [dirty, leaveTitle, leaveText]);
}
