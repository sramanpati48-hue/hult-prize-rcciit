"use client";
import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import EventForm from "./EventForm";
import Fluid from "./Fluid";
import { Switch } from "./Forms";
import { logout, setFlag, type State } from "./actions";
import { DeleteDialog, NoEvents, SavedDialog, Tick } from "./Outcome";
import type { EventItem } from "../../utils/db";
import { phase, showDate } from "../../utils/event";

const pill = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-night/70 px-4 text-sm transition-colors hover:border-white sm:px-5 sm:text-base";

function Toggle({ id, flag, on, label }: { id: string; flag: "show" | "popup"; on: boolean; label: string }) {
  return (
    <form action={setFlag}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="flag" value={flag} />
      <input type="hidden" name="value" value={String(!on)} />
      <Switch on={on} label={label} />
    </form>
  );
}

export default function Studio({ list, offline }: { list: EventItem[]; offline: boolean }) {
  // "list", "new", or the id of the event being edited
  const [view, setView] = useState(list.length || offline ? "list" : "new");
  const [saved, setSaved] = useState<{ id: string; edited: boolean } | null>(null);
  const [draft, setDraft] = useState(0);
  const [doomed, setDoomed] = useState<EventItem | null>(null);
  const rail = useRef<HTMLUListElement>(null);

  const editing = list.find((e) => e.id === view);
  const done = saved && list.find((e) => e.id === saved.id);
  // the website shows one popup: the newest running event that has it switched on
  const popup = list.find((e) => e.popup && phase(e) !== "ended");

  const go = (to: string) => {
    setSaved(null);
    setView(to);
  };

  const onSaved = (state: State) => {
    setSaved({ id: state.id!, edited: view !== "new" });
    if (view === "new") setDraft(draft + 1);
    else setView("list");
  };

  const scroll = (way: number) => rail.current?.scrollBy({ left: way * rail.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <main className="relative isolate h-svh overflow-hidden">
      <Fluid />

      <div className="mx-auto flex h-full max-w-[82rem] flex-col gap-3 px-5 py-4 md:gap-6 md:px-10 md:py-7 short:gap-2 short:py-3">
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo.webp" alt="Hult Prize RCCIIT, home" width={62} height={38} preload />
            <Image src="/rcc_logo.png" alt="" width={25} height={44} />
          </Link>
          <nav aria-label="Admin" className="order-last flex w-full rounded-full border border-white/15 bg-night/60 p-1 sm:order-none sm:w-auto">
            {[["list", "Events"], ["new", "New event"]].map(([key, label]) => (
              <button key={key} type="button" onClick={() => go(key)} aria-current={view === key ? "page" : undefined} className={`min-h-10 flex-1 cursor-pointer rounded-full px-5 transition-colors duration-300 sm:flex-none ${view === key ? "bg-white text-ink" : "hover:bg-white/10"}`}>
                {label}
              </button>
            ))}
          </nav>
          <div className="flex gap-2">
            {/* on phones the logo is the way back */}
            <Link href="/" className={`${pill} max-sm:!hidden`}>View website</Link>
            <form action={logout}>
              <button type="submit" className={pill}>Sign out</button>
            </form>
          </div>
        </header>

        <div className="relative min-h-0 flex-1">
          {/* stays mounted, so a half written event survives a look at the list */}
          <section aria-label="New event" className={view === "new" ? "step-in h-full" : "hidden"}>
            <EventForm key={draft} onSaved={onSaved} />
          </section>

          {editing && (
            <section aria-label={`Edit ${editing.title}`} className="step-in h-full">
              <EventForm key={editing.id} event={editing} onSaved={onSaved} />
            </section>
          )}

          {view === "list" && (
            <section aria-labelledby="all" className="step-in flex h-full flex-col gap-3">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h1 id="all" className="font-serif text-[clamp(2.25rem,min(6vw,9svh),4.5rem)] leading-none">Events</h1>
                  <p className="mt-2 text-sm text-white/80">
                    {offline || !list.length ? "" : `${list.length} in total, ${list.filter((e) => e.show && phase(e) !== "ended").length} on the website, popup ${popup ? "on" : "off"}.`}
                  </p>
                </div>
                {list.length > 1 && (
                  <div className="flex gap-2">
                    <button type="button" onClick={() => scroll(-1)} aria-label="Earlier in the list" className={`${pill} w-11 !px-0`}>‹</button>
                    <button type="button" onClick={() => scroll(1)} aria-label="Later in the list" className={`${pill} w-11 !px-0`}>›</button>
                  </div>
                )}
              </div>

              {offline && <p role="alert" className="text-white">The database could not be reached. Check MONGODB_URI and your network.</p>}
              {!offline && !list.length && <NoEvents onCreate={() => go("new")} />}

              <ul ref={rail} onWheel={(e) => !e.deltaX && rail.current?.scrollBy({ left: e.deltaY })} className="no-bar flex min-h-0 flex-1 snap-x gap-4 overflow-x-auto overflow-y-hidden empty:hidden">
                {list.map((e, i) => {
                  const state = phase(e);
                  return (
                    <li key={e.id} style={{ animationDelay: `${Math.min(i, 6) * 90}ms` }} className="rise-in group flex h-full max-h-[44rem] w-[min(82vw,21rem)] shrink-0 snap-start flex-col rounded-3xl border border-white/10 bg-night/80 p-3 transition-colors duration-500 hover:border-white/40 short:w-[32rem] short:flex-row short:gap-3">
                      <Link href={`/events/${e.id}`} className="relative block min-h-0 flex-1 overflow-hidden rounded-2xl">
                        <Image src={e.poster} alt={`Open the page for ${e.title}`} fill unoptimized className={`object-contain transition-[scale] duration-700 group-hover:scale-[1.04] ${state === "ended" ? "grayscale" : ""}`} />
                        <span className={`absolute left-2 top-2 rounded-full px-3 py-1 text-xs ${state === "live" ? "bg-sky text-ink" : "bg-night/85"}`}>
                          {state === "ended" ? "Ended" : state === "live" ? "Live now" : "Upcoming"}
                        </span>
                      </Link>
                      <div className="shrink-0 px-1 pt-2 short:flex short:w-56 short:flex-col short:justify-center short:pt-0">
                        <h2 className="truncate font-serif text-2xl" title={e.title}>{e.title}</h2>
                        <p className="truncate text-sm text-white/60">{e.start ? showDate(e.start) : "No date yet. Edit to add one."}</p>
                        <Toggle id={e.id} flag="show" on={e.show} label="Show on website" />
                        <Toggle id={e.id} flag="popup" on={e.popup} label="Show as popup" />
                        <div className="flex gap-2 pt-1">
                          <button type="button" onClick={() => go(e.id)} className={`${pill} flex-1`}>Edit</button>
                          <button type="button" onClick={() => setDoomed(e)} aria-haspopup="dialog" className={`${pill} flex-1`}>Delete</button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {doomed && <DeleteDialog event={doomed} onClose={() => setDoomed(null)} />}

          {done && saved.edited && <SavedDialog event={done} onClose={() => setSaved(null)} />}

          {done && !saved.edited && view === "new" && (
            <div role="dialog" aria-label="Event created" className="no-bar fixed inset-0 z-[95] flex flex-col items-center overflow-y-auto bg-night p-4 text-center">
              <div className="relative m-auto flex w-full max-w-xs shrink-0 flex-col items-center">
                <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/4">
                  {Array.from({ length: 18 }, (_, i) => (
                    <span key={i} className={`burst absolute h-4 w-3 rounded-t-full opacity-0 ${i % 3 ? (i % 3 === 1 ? "bg-sky" : "bg-white") : "bg-heritage"}`} style={{ "--a": `${i * 20}deg`, animationDelay: `${(i % 4) * 60}ms` } as React.CSSProperties} />
                  ))}
                </div>
                <div className="relative">
                  <Image src={done.poster} alt="" width={done.width} height={done.height} unoptimized className="pop h-auto max-h-[30svh] w-auto rounded-2xl" />
                  <Tick className="absolute -bottom-6 left-1/2 w-14 -translate-x-1/2" />
                </div>
                <p className="mt-9 font-serif text-4xl">Your event is created</p>
                <p className="mt-1 break-words text-sm text-white/60">{done.title} is saved. Choose where people see it.</p>
                <div className="mt-3 w-full">
                  <Toggle id={done.id} flag="show" on={done.show} label="Show on website" />
                  <Toggle id={done.id} flag="popup" on={done.popup} label="Show as popup" />
                </div>
                <div className="mt-4 flex w-full gap-2">
                  <button type="button" autoFocus onClick={() => go("new")} className="btn flex-1 border border-white/25 !px-3">Create another</button>
                  <button type="button" onClick={() => go("list")} className="btn flex-1 bg-white !px-3 text-ink">See all events</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
