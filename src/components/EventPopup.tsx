"use client";
import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import type { EventItem } from "../utils/db";
import { phase } from "../utils/event";

// The newest popup poster, once per visit. A native modal dialog: Escape closes it and focus stays inside.
export default function EventPopup({ event }: { event: EventItem }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    // the cached page can outlive the event by a little, so check the clock here too
    if (sessionStorage.getItem("popup") === event.id || phase(event) === "ended") return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => {
      dialog.current?.showModal();
      sessionStorage.setItem("popup", event.id);
    }, still ? 300 : 2900); // after the preloader has lifted
    return () => clearTimeout(timer);
  }, [event]);

  return (
    <dialog ref={dialog} aria-label={event.title} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()} className="popup m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 text-inherit">
      <div className="relative" style={{ width: `min(90vw, 34rem, ${(78 * event.width) / event.height}svh)` }}>
        <Link href={`/events/${event.id}`} className="block overflow-hidden rounded-3xl">
          <Image src={event.poster} alt={`Poster for ${event.title}. Open the event page`} width={event.width} height={event.height} unoptimized loading="eager" className="h-auto w-full" />
        </Link>
        <button type="button" autoFocus onClick={() => dialog.current?.close()} aria-label="Close" className="absolute -right-3 -top-3 grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-white/30 bg-night transition-colors hover:border-heritage hover:bg-heritage">
          <X size={20} />
        </button>
      </div>
    </dialog>
  );
}
