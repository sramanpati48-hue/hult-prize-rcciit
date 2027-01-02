import React from "react";
import GalleryGrid from "./GalleryGrid";
import { GALLERY } from "../utils/data";

// Two-row counter-scrolling darkroom gallery emerging from obsidian edges.
export default function Gallery() {
  return (
    <section id="gallery" aria-labelledby="gallery-heading" className="py-24 md:py-36">
      <GalleryGrid
        items={GALLERY}
        marquee
        header={
          <div className="min-w-0">
            <h2 id="gallery-heading" data-split className="title min-w-0 break-words">
              Gallery
            </h2>
            <p data-fade className="mt-3 max-w-[44ch] text-base leading-relaxed text-white/70 md:text-lg">
              Moments of innovation, inspiration, and impact
            </p>
          </div>
        }
      />
    </section>
  );
}
