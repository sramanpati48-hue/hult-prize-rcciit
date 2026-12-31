"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { Pose } from "./coin";

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

/*
 * One coin for the whole page. It moves between the [data-dock] elements in document order:
 * it sits exactly inside a dock for that dock's scroll range and flies to the next in between.
 * Sizes and positions of the docks are plain CSS, so each screen size lays out itself.
 *   data-at / data-until  fraction of the parent [data-track] (pinned sections)
 *   data-last             stays seated once reached
 */
export default function CoinStage() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const docks = Array.from(document.querySelectorAll<HTMLElement>("[data-dock]"));
    const halo = document.querySelector<HTMLElement>("[data-halo]");
    const orbits = Array.from(halo?.querySelectorAll<HTMLElement>("[data-orbit]") ?? []);
    let coin: ReturnType<typeof import("./coin").createCoin> | null = null;
    let dead = false;
    let spin = 0;
    let speed = 0;
    let dragX: number | null = null;
    let at: Pose = { x: 0, y: 0, d: 0, turn: 0, roll: 0 };
    const mouse = { x: 0, y: 0 };
    const tilt = { x: 0, y: 0 };
    const intro = { v: still ? 1 : 0 };
    const introTween = gsap.to(intro, { v: 1, duration: 2.2, delay: 1.9, ease: "expo.out" });

    // three.js loads after first paint
    import("./coin")
      .then(({ createCoin }) => {
        if (!dead) coin = createCoin(cv);
      })
      .catch(() => document.documentElement.classList.add("no-coin"));

    const range = (el: HTMLElement) => {
      const s = scrollY;
      if (el.dataset.at) {
        const r = el.closest("[data-track]")!.getBoundingClientRect();
        const span = r.height - innerHeight;
        const from = r.top + s + span * +el.dataset.at;
        return [from, r.top + s + span * +(el.dataset.until ?? el.dataset.at)];
      }
      if ("last" in el.dataset) {
        // The socket is sticky, so measure its wrapper instead
        return [el.closest("[data-anchor]")!.getBoundingClientRect().top + s - innerHeight * 0.25, Infinity];
      }
      const r = el.getBoundingClientRect();
      const mid = r.top + s + r.height / 2;
      return [mid - innerHeight * 0.65, mid - innerHeight * 0.3];
    };

    const read = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, d: r.width, turn: +(el.dataset.turn ?? 0), roll: +(el.dataset.roll ?? 0) };
    };

    const tick = (time: number) => {
      if (!coin) return;
      const s = scrollY;
      const ranges = docks.map(range);
      docks.forEach((el, i) => el.toggleAttribute("data-on", s >= ranges[i][0] - 4));

      let i = 0;
      while (i < docks.length - 1 && s >= ranges[i + 1][0]) i++;
      const to = ranges[i][1];
      let flight = 0;
      const a = read(docks[i]);
      let pose: Pose = a;
      if (i < docks.length - 1 && s > to) {
        const t = clamp((s - to) / (ranges[i + 1][0] - to));
        // part linear, so the coin is already moving the moment it leaves a dock
        const e = mix(t, ease(t), 0.35);
        const b = read(docks[i + 1]);
        flight = Math.sin(Math.PI * t);
        const hop = docks[i + 1].dataset.hop ? flight * a.d * 0.9 : 0;
        // y is linear in scroll so long flights never swing off screen
        pose = { x: mix(a.x, b.x, e), y: mix(a.y, b.y, hop ? e : t) - hop, d: mix(a.d, b.d, e), turn: mix(a.turn, b.turn, e), roll: mix(a.roll, b.roll, e) };
      }

      // 1 on an opening dock, fading out early in the flight away from the last one
      const inHero = (n: number) => !!docks[n]?.closest("#home");
      const rings = !inHero(i) ? 0 : inHero(i + 1) || s <= to ? 1 : 1 - clamp(((s - to) / (ranges[i + 1][0] - to)) * 3);

      spin += speed;
      speed *= 0.95;
      // settle back to face-on after a drag
      if (dragX === null) spin += (Math.round(spin / (Math.PI * 2)) * Math.PI * 2 - spin) * 0.02;
      const loose = still ? 0 : 0.3 + flight * 0.7;
      tilt.x += (mouse.y * 0.35 - tilt.x) * 0.06;
      tilt.y += (mouse.x * 0.55 - tilt.y) * 0.06;
      const bob = still ? 0 : Math.sin(time * 1.4) * pose.d * 0.012 * flight;
      at = { ...pose, rings, y: pose.y + bob, d: pose.d * mix(0.6, 1, intro.v), turn: pose.turn + spin - (1 - intro.v) * Math.PI * 4 };
      coin.render(at, tilt.x * loose, tilt.y * loose);

      if (halo) {
        const box = halo.parentElement!.getBoundingClientRect();
        halo.style.visibility = "visible";
        halo.style.width = `${at.d}px`;
        halo.style.translate = `${at.x - box.left - at.d / 2}px ${at.y - box.top - at.d / 2}px`;
        orbits.forEach((o) => (o.style.rotate = `${at.turn * +(o.dataset.orbit || 1) * 40}deg`));
      }
    };
    gsap.ticker.add(tick);

    const onCoin = (e: PointerEvent) =>
      Math.hypot(e.clientX - at.x, e.clientY - at.y) < at.d / 2 && !(e.target as Element).closest("a,button,input,select,textarea,label,summary,dialog");
    const move = (e: PointerEvent) => {
      mouse.x = e.clientX / innerWidth - 0.5;
      mouse.y = e.clientY / innerHeight - 0.5;
      if (dragX !== null) {
        speed = (e.clientX - dragX) * 0.004;
        dragX = e.clientX;
      }
      document.body.style.cursor = dragX !== null ? "grabbing" : onCoin(e) ? "grab" : "";
    };
    const down = (e: PointerEvent) => {
      if (onCoin(e)) {
        dragX = e.clientX;
        e.preventDefault();
      }
    };
    const up = () => (dragX = null);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);

    return () => {
      dead = true;
      introTween.kill();
      gsap.ticker.remove(tick);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      document.body.style.cursor = "";
      coin?.dispose();
    };
  }, []);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-10 h-full w-full" />;
}
