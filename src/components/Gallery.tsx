import React from "react";
import GalleryGrid from "./GalleryGrid";
import { GALLERY } from "../utils/data";

// Two-row endless left-to-right gallery marquee, placed right after "How it works".
export default function Gallery() {
  return (
    <section id="gallery" aria-labelledby="gallery-heading" className="py-24 md:py-36">
      <div className="wrap relative z-20">
        <h2 id="gallery-heading" data-split className="title">
          Gallery
        </h2>
        <p data-fade className="mt-3 font-serif text-[clamp(1.5rem,2.6vw,2.25rem)] leading-tight tracking-[-0.015em] text-heritage">
          Moments of innovation, inspiration, and impact
        </p>
      </div>

      <div className="relative z-20 mt-10 md:mt-14">
        <GalleryGrid items={GALLERY} marquee />
      </div>
    </section>
  );
}
