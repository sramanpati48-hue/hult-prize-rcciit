import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { EventItem } from "../utils/db";

// The two newest posters, shown whole. Nothing is rendered when no event is switched on.
export default function Events({ events }: { events: EventItem[] }) {
  if (!events.length) return null;
  return (
    <section id="events" className="py-24 md:py-32">
      <div className="wrap relative z-20">
        <h2 data-split className="title text-center">Join Us</h2>
        <ul className="mt-14 flex flex-wrap items-center justify-center gap-8">
          {events.map((e) => (
            <li data-fade key={e.id} className="w-full max-w-md md:w-auto md:max-w-full">
              <Link href={`/events/${e.id}`} aria-label={e.title} className="block overflow-hidden rounded-3xl border border-white/10 transition-colors duration-500 hover:border-heritage">
                <Image src={e.poster} alt={`Poster for ${e.title}`} width={e.width} height={e.height} unoptimized className="h-auto w-full object-contain md:h-[28rem] md:w-auto md:max-w-full" />
              </Link>
            </li>
          ))}
        </ul>
        <div data-fade className="mt-12 text-center">
          <Link href="/events" className="btn bg-white text-ink">Check out all events</Link>
        </div>
      </div>
    </section>
  );
}
