import React from "react";
import Image from "next/image";
import type { GalleryItem } from "../utils/data";

type Props = {
  items: GalleryItem[];
  immediate?: boolean;
  marquee?: boolean;
};

export default function GalleryGrid({ items, immediate = false, marquee = false }: Props) {
  if (!items.length) {
    return (
      <div className="wrap py-24 text-center">
        <p className="font-serif text-[clamp(2rem,4vw,3rem)] leading-tight text-white/80">
          Photos coming soon
        </p>
      </div>
    );
  }

  const renderCard = (item: GalleryItem, index: number, isMarquee: boolean, keyPrefix = "") => {
    const isWide = Boolean(item.wide);
    const cardClass = isMarquee
      ? isWide
        ? "gallery-card gallery-card-wide group"
        : "gallery-card group"
      : "gallery-card gallery-card-grid group";

    return (
      <li
        key={`${keyPrefix}${item.id}`}
        className={`shrink-0 ${!isMarquee && isWide ? "sm:col-span-2 md:col-span-2" : ""} ${
          !isMarquee && immediate ? "rise-in" : ""
        }`}
        style={!isMarquee && immediate ? { animationDelay: `${Math.min(index * 60, 360)}ms` } : undefined}
        data-fade={!isMarquee && !immediate ? true : undefined}
      >
        <div className={cardClass}>
          <Image
            src={item.src}
            alt={item.alt}
            fill
            loading={isMarquee ? "eager" : undefined}
            sizes={
              isWide
                ? "(min-width: 768px) 30rem, 23rem"
                : "(min-width: 768px) 21rem, 17rem"
            }
            className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
          />
        </div>
      </li>
    );
  };

  const mid = Math.ceil(items.length / 2);
  const rows = [items.slice(0, mid), items.slice(mid)].filter((r) => r.length > 0);

  return marquee ? (
    <div className="gallery-marquee">
      {rows.map((row, rowIdx) => {
        const cycle = [...row, ...row];
        return (
          <div
            key={rowIdx}
            className="gallery-track"
            style={{ "--marquee-duration": rowIdx === 0 ? "32s" : "38s" } as React.CSSProperties}
          >
            <ul className="gallery-row">
              {cycle.map((item, i) => renderCard(item, i, true, `a-${i}-`))}
            </ul>
            <ul aria-hidden className="gallery-row">
              {cycle.map((item, i) => renderCard(item, i, true, `b-${i}-`))}
            </ul>
          </div>
        );
      })}
    </div>
  ) : (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 md:gap-5">
      {items.map((item, i) => renderCard(item, i, false))}
    </ul>
  );
}
