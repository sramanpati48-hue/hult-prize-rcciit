import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import Motion from "../../components/Motion";
import { listEvents, type EventItem } from "../../utils/db";
import { phase, showDate, startsIn } from "../../utils/event";

export const revalidate = 60;
export const metadata: Metadata = { title: "Events - Hult Prize RCCIIT", description: "Upcoming and past events of the Hult Prize chapter at RCCIIT." };

const INSTAGRAM = "https://www.instagram.com/hp.rcciit/";
const part = (date: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...options }).format(date);

/** A running or coming event, on a card lit by its own poster. */
function Card({ event }: { event: EventItem }) {
  const live = phase(event) === "live";
  const small = "btn !min-h-11 !px-5 text-sm";
  return (
    <li data-fade className="relative isolate overflow-hidden rounded-3xl border border-white/10 transition-colors duration-500 hover:border-heritage">
      <Image src={event.poster} alt="" aria-hidden fill unoptimized className="-z-10 scale-150 object-cover blur-3xl saturate-150" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-black/65" />
      <article className="flex h-full flex-col gap-4 p-3">
        <Link href={`/events/${event.id}`} aria-label={`Open ${event.title}`} className="relative block aspect-square">
          <Image src={event.poster} alt={`Poster for ${event.title}`} fill unoptimized loading="eager" className="rounded-2xl object-contain" />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col px-1 pb-1">
          {event.start && (
            <p className="flex items-center gap-2 text-sm">
              {live && <span aria-hidden className="h-2 w-2 rounded-full bg-sky motion-safe:animate-pulse" />}
              {live ? "Happening now" : startsIn(event.start)}
            </p>
          )}
          <h2 className="mt-1 line-clamp-2 break-words font-serif text-3xl leading-tight">{event.title}</h2>
          {event.start && <p className="text-sm text-white/70">{showDate(event.start)}</p>}
          <p className="mt-2 line-clamp-2 break-words text-sm text-white/80">{event.description}</p>
          <div className="mt-auto flex flex-wrap gap-2 pt-4">
            <a href={event.link} target="_blank" rel="noopener noreferrer" className={`${small} bg-white text-ink`}>Register</a>
            <Link href={`/events/${event.id}`} className={`${small} border border-white/30`}>Details</Link>
          </div>
        </div>
      </article>
    </li>
  );
}

export default async function EventsPage() {
  let list: EventItem[] | null = null;
  try {
    list = await listEvents({ show: true });
  } catch (error) {
    console.error("Events unavailable:", error);
  }

  const time = (date?: Date) => date?.getTime() ?? Infinity;
  // soonest first for what is coming, latest first for what is over
  const coming = list?.filter((e) => phase(e) !== "ended").sort((a, b) => time(a.start) - time(b.start)) ?? [];
  const past = list?.filter((e) => phase(e) === "ended").sort((a, b) => time(b.end) - time(a.end)) ?? [];

  return (
    <>
      <Navbar />
      <main className="flex min-h-svh flex-col pt-24 md:pt-28">
        <h1 className="sr-only">Events</h1>

        {!coming.length && !past.length && (
          <div className="wrap flex flex-1 flex-col items-center justify-center pb-24 pt-16 text-center md:pb-28">
            <div aria-hidden className="relative grid w-40 place-items-center">
              <span className="absolute -inset-5 rounded-full border border-dashed border-heritage/60 motion-safe:animate-[spin_30s_linear_infinite]" />
              <span className="absolute -inset-11 rounded-full border border-white/10" />
              <div className="socket grid w-full place-items-center">
                <Image src="/logo.webp" alt="" width={96} height={59} className="opacity-40" />
              </div>
            </div>
            <p className="mt-20 font-serif text-[clamp(2.5rem,6vw,4.5rem)] leading-none text-balance">{list ? "No events listed" : "Events could not be loaded"}</p>
            <p className="mt-4 max-w-sm text-lg text-white/60">{list ? "New events will appear here. Follow us on Instagram to hear first." : "Try again in a minute."}</p>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="btn mt-8 bg-white text-ink">Follow on Instagram</a>
          </div>
        )}

        {coming.length > 0 && (
          <ul className="wrap grid gap-4 py-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {coming.map((e) => <Card key={e.id} event={e} />)}
          </ul>
        )}

        {past.length > 0 && (
          <section aria-labelledby="past" className="wrap py-16 md:py-24">
            {!coming.length && <p className="mb-16 text-center text-lg text-white/60">Nothing coming up right now.</p>}
            <h2 id="past" data-split className="title">Past events</h2>
            <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
              {past.map((e) => (
                <li data-fade key={e.id}>
                  <Link href={`/events/${e.id}`} className="group block">
                    <span className="relative block aspect-square overflow-hidden rounded-3xl bg-[#19181d] ring-1 ring-white/10 transition-shadow duration-500 group-hover:ring-heritage">
                      <Image src={e.poster} alt="" fill unoptimized className="object-contain grayscale transition-[filter] duration-700 group-hover:grayscale-0 group-focus-visible:grayscale-0" />
                    </span>
                    <span className="mt-3 block break-words font-serif text-2xl leading-tight">{e.title}</span>
                    {e.end && <span className="block text-sm text-white/55">{part(e.end, { day: "numeric", month: "short", year: "numeric" })}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
      <Motion />
    </>
  );
}
