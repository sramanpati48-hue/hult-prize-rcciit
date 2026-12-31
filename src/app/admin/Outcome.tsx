"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { removeEvent } from "./actions";
import { Spinner } from "./Forms";
import type { EventItem } from "../../utils/db";

/** A ring and tick that draw themselves. */
export function Tick({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 52 52" aria-hidden className={`fill-night stroke-heritage ${className}`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="26" cy="26" r="24" pathLength="1" className="draw" />
      <path d="M15 27l8 8 15-17" pathLength="1" fill="none" className="draw [animation-delay:.55s]" />
    </svg>
  );
}

/** Asks before deleting, then shows the event leaving. */
export function DeleteDialog({ event, onClose }: { event: EventItem; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [stage, setStage] = useState<"ask" | "busy" | "gone" | "failed">("ask");

  useEffect(() => dialog.current?.showModal(), []);

  const remove = async () => {
    setStage("busy");
    const data = new FormData();
    data.set("id", event.id);
    const result = await removeEvent(data).catch(() => null);
    setStage(result?.ok ? "gone" : "failed");
  };

  return (
    <dialog ref={dialog} aria-label={`Delete ${event.title}`} onClose={onClose} onCancel={(e) => stage === "busy" && e.preventDefault()} className="popup no-bar m-auto max-h-[96svh] w-[min(92vw,24rem)] rounded-[2rem] border border-white/15 bg-[#19181d] p-6 text-center text-white">
      <div className="relative mx-auto grid h-40 w-40 place-items-center">
        <Image src={event.poster} alt="" width={event.width} height={event.height} unoptimized className={`max-h-40 w-auto rounded-2xl ${stage === "gone" ? "toss" : ""}`} />
        {stage === "gone" && <Tick className="absolute w-24" />}
      </div>

      <div aria-live="polite">
        <p className="mt-5 break-words font-serif text-4xl leading-tight">{stage === "gone" ? "Event deleted" : `Delete ${event.title}?`}</p>
        <p className={`mt-2 ${stage === "failed" ? "text-heritage" : "text-white/60"}`}>
          {stage === "gone" ? `${event.title} is no longer on the website.` : stage === "failed" ? "It could not be deleted. Check your connection and try again." : "This removes the event and its poster for good."}
        </p>
      </div>

      {stage === "gone" ? (
        <button type="button" autoFocus onClick={() => dialog.current?.close()} className="btn mt-6 w-full bg-white text-ink">Done</button>
      ) : (
        <div className="mt-6 flex gap-2">
          <button type="button" autoFocus disabled={stage === "busy"} onClick={() => dialog.current?.close()} className="btn flex-1 border border-white/25 !px-3">Keep it</button>
          <button type="button" disabled={stage === "busy"} onClick={remove} className="btn flex-1 bg-heritage !px-3 text-white">
            {stage === "busy" && <Spinner />}
            {stage === "busy" ? "Deleting" : "Delete event"}
          </button>
        </div>
      )}
    </dialog>
  );
}

/** Confirms an edit, with the poster as it is now. */
export function SavedDialog({ event, onClose }: { event: EventItem; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);

  return (
    <dialog ref={dialog} aria-label="Changes to your event are saved" onClose={onClose} className="popup no-bar m-auto max-h-[96svh] w-[min(92vw,24rem)] rounded-[2rem] border border-white/15 bg-[#19181d] p-6 text-center text-white">
      <div className="relative mx-auto w-fit">
        <Image src={event.poster} alt="" width={event.width} height={event.height} unoptimized className="pop max-h-40 w-auto rounded-2xl" />
        <Tick className="absolute -bottom-6 left-1/2 w-14 -translate-x-1/2" />
      </div>
      <p className="mt-10 font-serif text-4xl leading-tight">Your event is saved</p>
      <p className="mt-2 break-words text-white/60">{event.title} is up to date.</p>
      <button type="button" autoFocus onClick={() => dialog.current?.close()} className="btn mt-6 w-full bg-white text-ink">Done</button>
    </dialog>
  );
}

// [colour, resting place, spread on hover]
const SLOTS = [
  ["bg-sky", "-translate-x-16 -rotate-[10deg]", "group-hover:-translate-x-28 group-hover:-rotate-[16deg] group-focus-visible:-translate-x-28 group-focus-visible:-rotate-[16deg]"],
  ["bg-heritage", "translate-x-16 rotate-[10deg]", "group-hover:translate-x-28 group-hover:rotate-[16deg] group-focus-visible:translate-x-28 group-focus-visible:rotate-[16deg]"],
];
const card = "absolute inset-0 rounded-3xl transition-[translate,rotate] duration-700 ease-[cubic-bezier(.34,1.45,.64,1)]";

/** No events yet: a hand of blank posters that fans out, with the front one waiting to be made. */
export function NoEvents({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="no-bar flex min-h-0 flex-1 flex-col overflow-y-auto">
      <button type="button" onClick={onCreate} className="group m-auto flex shrink-0 cursor-pointer flex-col items-center px-4 py-6 text-center">
        <span aria-hidden className="pop relative block aspect-[4/5] w-[min(12rem,26svh)]">
          {SLOTS.map(([colour, rest, spread]) => (
            <span key={colour} className={`${card} ${colour} ${rest} ${spread}`}>
              <span className="absolute inset-x-6 bottom-0 top-1/3 rounded-t-full bg-white/20" />
            </span>
          ))}
          <span className={`${card} grid place-items-center bg-white text-ink group-hover:-translate-y-3 group-focus-visible:-translate-y-3`}>
            <span className="grid aspect-square w-2/5 place-items-center rounded-full border border-ink/20 transition-[rotate,background-color,color] duration-500 group-hover:rotate-90 group-hover:bg-heritage group-hover:text-white">
              <svg viewBox="0 0 24 24" className="w-1/2 fill-none stroke-current stroke-2"><path d="M12 5v14M5 12h14" strokeLinecap="round" /></svg>
            </span>
          </span>
        </span>
        <span className="mt-10 font-serif text-[clamp(2.25rem,min(6vw,8svh),4rem)] leading-none">No events yet</span>
        <span className="mt-3 max-w-xs text-white/70">Your first poster takes this spot. It takes a minute to set up.</span>
        <span className="btn mt-7 bg-white text-ink">Create an event</span>
      </button>
    </div>
  );
}
