"use client";

import { useEffect, useRef } from "react";
import { withPhotos } from "@/lib/flyers/assets";
import type { FlyerPlan } from "@/lib/flyers/build";
import { drawFlyer, HEIGHT, WIDTH, type FlyerStyle } from "@/lib/flyers/draw";

/** El cuadro que mejor cuenta cada flyer, ya con todo a la vista. */
export function Still({ plan, style, label }: { plan: FlyerPlan; style: FlyerStyle; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    void withPhotos(plan.flyer).then((f) => {
      const c = live && ref.current?.getContext("2d");
      if (c) { c.setTransform(0.5, 0, 0, 0.5, 0, 0); drawFlyer(c, f, style, f.kind === "week" ? 1.2 : 2.6); }
    });
    return () => { live = false; };
  }, [plan, style]);
  return <canvas ref={ref} width={WIDTH / 2} height={HEIGHT / 2} role="img" aria-label={label} className="aspect-[9/16] w-full rounded-lg bg-muted" />;
}
