"use client";
import React from "react";

const STEPS = [
  { title: "Form your team", text: "Find classmates who care about the same problem." },
  { title: "Pitch on campus", text: "Present your venture to the jury at the RCCIIT on-campus round." },
  { title: "Regional Summits", text: "Campus winners are fast-tracked to compete against other universities." },
  { title: "Compete for $1M", text: "The global winning team receives 1 million USD in seed funding." },
];

// Scroll position (fraction of the pinned stretch) where the coin rests on each step
const rest = (i: number) => 0.08 + i * 0.28;

function goTo(i: number) {
  const el = document.getElementById("how")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  scrollTo({ top: el.offsetTop + (el.offsetHeight - innerHeight) * (rest(i) + 0.03), behavior: still ? "auto" : "smooth" });
}

// The climb: four arches, each taller. The coin hops up them while the screen holds still.
export default function Journey() {
  return (
    <section id="how" data-track className="relative h-[380vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-20 md:pt-24 short:pt-16">
        <h2 data-split className="title wrap relative z-20 short:!text-3xl">Four steps, each one higher</h2>
        <div className="wrap relative mt-6 min-h-0 flex-1 max-md:!px-3 short:mt-2">
          <ol className="relative h-full">
            {STEPS.map((s, i) => (
              <li key={s.title} className="step" style={{ "--i": i } as React.CSSProperties}>
                <div data-rise className="arch relative flex h-full flex-col items-center rounded-t-full p-2 lg:p-4">
                  <span data-dock data-at={rest(i)} data-until={rest(i) + 0.06} data-turn={(i + 2) * 6.2832} data-hop={i ? 1 : undefined} className="socket" />
                  <button type="button" onClick={() => goTo(i)} aria-label={`Step ${i + 1}: ${s.title}`} className="absolute inset-0 z-20 cursor-pointer rounded-t-full" />
                  <div className="step-text">
                    <span aria-hidden className="step-num block font-serif leading-none">{i + 1}</span>
                    <h3 className="mt-2 text-2xl leading-tight tracking-tight short:mt-0">{s.title}</h3>
                    <p className="mt-2 text-white/80 short:mt-1">{s.text}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
