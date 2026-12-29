import React from "react";
import Image from "next/image";

const STATEMENT =
  "We are the Hult Prize chapter at RCCIIT. Students here find a problem worth solving, build a venture around it, and pitch it on campus for a place on the world stage.".split(" ");

// Invisible spots the coin travels between
const dock = "absolute aspect-square -translate-x-1/2 -translate-y-1/2";

export default function Opening() {
  return (
    <section id="home" data-track className="relative h-[340vh]">
      <span id="about" className="absolute top-[216vh]" />
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Orbits centred on the coin (CoinStage moves them); the two dots circle as it turns */}
        <div data-halo aria-hidden className="invisible absolute left-0 top-0 aspect-square">
          <div className="absolute -inset-[12%] rounded-full border border-white/15" />
          <div data-orbit className="absolute -inset-[26%] rounded-full border border-white/10">
            <span className="absolute left-full top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-heritage" />
          </div>
          <div data-orbit="-0.6" className="absolute -inset-[52%] rounded-full border border-white/[.07]">
            <span className="absolute left-0 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky" />
          </div>
        </div>

        <p data-big aria-hidden className="absolute inset-x-0 bottom-[calc(1rem+4.5vw)] whitespace-nowrap text-center text-[22.5vw] leading-[.8] tracking-[-0.065em] short:left-[46%] short:text-[11vw]">
          hult prize
        </p>

        <div data-dock data-at="0" data-turn="-0.45" data-roll="-0.14" className={`${dock} left-1/2 top-[66%] w-[min(52vw,27svh)] md:left-[57%] md:top-1/2 md:w-[min(56svh,36vw)] short:left-[74%] short:top-[50%] short:w-[62svh]`}>
          <Image src="/logo.webp" alt="" width={360} height={220} className="hidden h-full w-full object-contain [.no-coin_&]:block" />
        </div>
        <div data-dock data-at="0.42" data-turn="3.1416" data-roll="-0.14" className={`${dock} left-1/2 top-1/2 w-[min(70vw,60svh)] md:w-[min(82svh,60vw)] short:w-[70svh]`} />
        <div data-dock data-at="0.82" data-until="0.86" data-turn="5.83" data-roll="-0.14" className={`${dock} left-1/2 top-[22%] w-[min(36vw,22svh)] md:left-[80%] md:top-1/2 md:w-[min(52svh,30vw)] short:left-[81%] short:top-[54%] short:w-[48svh]`} />

        <div data-one className="absolute inset-x-0 top-20 z-20 flex flex-col justify-between gap-6 px-5 pt-4 md:flex-row md:px-8 short:top-14 short:max-w-[46%] short:!flex-col short:!justify-start short:gap-3">
          <h1 className="max-w-[14ch] text-[clamp(2rem,3.8vw,3.75rem)] uppercase leading-[.98] tracking-[-0.02em] short:text-[1.75rem]">
            Student startups for real problems.
          </h1>
          <div className="max-w-[17rem]">
            <p className="text-white/70">RCC Institute of Information Technology, Beleghata.</p>
            <a href="#partner" className="btn mt-4 min-h-11 border border-white/40 px-5 text-sm">
              Get involved
            </a>
          </div>
        </div>

        <div data-two className="pointer-events-none invisible absolute inset-0 z-20 flex items-end px-5 pb-[9svh] md:items-center md:px-8 md:pb-0 short:!items-center short:!pb-0 short:pt-10">
          <p className="max-w-[58rem] text-[clamp(1.75rem,4vw,4rem)] leading-[1.12] tracking-[-0.025em] md:max-w-[58vw] short:!max-w-[60vw] short:text-[1.35rem]">
            {STATEMENT.map((w, i) => (
              <span key={i} data-word>{w} </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
