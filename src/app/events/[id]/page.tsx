import React, { cache } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Fluid from "../../admin/Fluid";
import { getEvent } from "../../../utils/db";
import { phase, showDate } from "../../../utils/event";

export const revalidate = 60;
// none are built ahead of time; each page is made on first visit and then cached
export const generateStaticParams = () => [];

type Props = { params: Promise<{ id: string }> };
const load = cache(getEvent);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await load((await params).id);
  if (!event) return {};
  const description = event.description.slice(0, 160);
  return {
    title: `${event.title} - Hult Prize RCCIIT`,
    description,
    openGraph: { title: event.title, description, images: [{ url: event.poster, width: event.width, height: event.height }] },
  };
}

export default async function EventPage({ params }: Props) {
  const event = await load((await params).id);
  if (!event) notFound();
  const ended = phase(event) === "ended";

  const row = "rounded-2xl bg-white/10 px-5 py-4 backdrop-blur-sm";
  const pill = "inline-flex min-h-11 items-center rounded-full border border-white/20 bg-night/70 px-4 text-sm transition-colors hover:border-heritage sm:px-5 sm:text-base";

  return (
    <main className="relative isolate">
      <Fluid page />
      <div className="wrap flex min-h-svh max-w-[82rem] flex-col py-4 md:py-7">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo.webp" alt="Hult Prize RCCIIT, home" width={62} height={38} preload />
            <Image src="/rcc_logo.png" alt="" width={25} height={44} />
          </Link>
          <nav aria-label="Event" className="flex gap-2">
            <Link href="/events" className={pill}>All events</Link>
            <Link href="/" className={`${pill} max-sm:hidden`}>Back to home</Link>
          </nav>
        </header>

        <div className="grid flex-1 content-center items-center gap-8 py-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
          <Image src={event.poster} alt={`Poster for ${event.title}`} width={event.width} height={event.height} unoptimized preload className="rise-in mx-auto h-auto max-h-[60svh] w-auto max-w-full rounded-3xl border border-white/20 lg:sticky lg:top-8 lg:max-h-[78svh]" />
          <div className="rise-in min-w-0" style={{ animationDelay: "120ms" }}>
            <h1 className="title break-words">{event.title}</h1>

            {event.start && event.end && (
              <dl className="mt-6 grid gap-2 sm:grid-cols-2">
                <div className={row}>
                  <dt className="text-sm text-white/60">Starts</dt>
                  <dd className="text-lg">{showDate(event.start)}</dd>
                </div>
                <div className={row}>
                  <dt className="text-sm text-white/60">Ends</dt>
                  <dd className="text-lg">{showDate(event.end)}</dd>
                </div>
              </dl>
            )}
            <p className={`${row} mt-2 whitespace-pre-line break-words text-lg text-white/85`}>{event.description}</p>

            {ended ? (
              <p className={`${row} mt-6 text-center text-lg`}>This event has ended.</p>
            ) : (
              <a href={event.link} target="_blank" rel="noopener noreferrer" className="btn mt-6 !min-h-16 w-full bg-white text-lg text-ink">Register for this event</a>
            )}

            <h2 className="mt-10 font-serif text-3xl">Questions? Call us</h2>
            <ul className="mt-4 space-y-2">
              {event.contacts.map((c) => (
                <li key={c.phone}>
                  <a href={`tel:${c.phone.replace(/[\s-]/g, "")}`} className={`${row} flex flex-wrap items-center justify-between gap-2 text-lg transition-colors hover:bg-heritage`}>
                    <span>{c.name}</span>
                    <span className="tabular-nums">{c.phone}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
