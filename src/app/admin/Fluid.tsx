"use client";
import React, { useEffect, useRef } from "react";
import { fluid } from "./picture";

/** `page` suits a page that scrolls: it stays put behind, in the home page's colours only. */
export default function Fluid({ page = false }: { page?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const paint = fluid(canvas, page);
    if (!paint) return; // the plain dark colour stays

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = -100;
    const draw = (now: number) => {
      if (!still) frame = requestAnimationFrame(draw);
      if (!still && now - last < 33) return; // 30 frames a second is plenty for something this slow
      last = now;
      paint(Math.ceil(canvas.clientWidth / 5), Math.ceil(canvas.clientHeight / 5), now / 1000);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [page]);

  return (
    <div aria-hidden className={`${page ? "fixed" : "absolute"} inset-0 -z-10 overflow-hidden bg-night`}>
      <canvas ref={ref} className="h-full w-full scale-110 blur-md" />
      {/* a black veil so the form reads clearly, then film grain */}
      <div className="absolute inset-0 bg-black/55" />
      <div className="grain absolute inset-0" />
    </div>
  );
}
