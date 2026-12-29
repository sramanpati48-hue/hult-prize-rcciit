import React from "react";
import Image from "next/image";

const MAP = "https://www.google.com/maps/search/?api=1&query=RCC+Institute+of+Information+Technology+Kolkata";
const line = "mx-auto w-max font-serif text-[clamp(3.25rem,11vw,10.5rem)] leading-[1.02] tracking-[-0.025em]";

export default function Campus() {
  return (
    <section aria-label="Our campus" className="py-24 md:py-36">
      {/* Above the coin, so it passes behind the words and the photo */}
      <div className="wrap relative z-20 flex flex-col items-center">
        <h2 className="w-full">
          <span data-slide="-1" className={`block ${line}`}>Where the next<span className="sr-only"> team starts</span></span>
        </h2>
        {/* Kept near its real size and shape, so nothing is cropped or blurred */}
        <div data-grow className="mt-6 w-full max-w-[min(46rem,110svh)] overflow-hidden rounded-3xl md:mt-10">
          <Image src="/rcciit.webp" alt="RCC Institute of Information Technology building" width={696} height={480} sizes="(min-width: 768px) 736px, 100vw" className="h-auto w-full" />
        </div>
        <p aria-hidden data-slide="1" className={`mt-4 md:mt-8 ${line}`}>team starts</p>
        <p data-fade className="mt-8 max-w-md text-center text-lg text-white/70">
          RCC Institute of Information Technology, Beleghata. Ideas get their first pitch here, at the on-campus round.
        </p>
        <a data-fade href={MAP} target="_blank" rel="noopener noreferrer" className="btn mt-7 border border-white/40">Get directions</a>
      </div>
    </section>
  );
}
