"use client";
import React, { useRef, useState } from "react";
import { fromInput, monthGrid, showDate, toInput } from "../../utils/event";

const WEEK = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
const round = "grid h-10 w-10 cursor-pointer place-items-center rounded-full transition-[background-color,color,scale] active:scale-90 disabled:pointer-events-none disabled:opacity-25";
const pad = (n: number) => String(n).padStart(2, "0");

function Stepper({ label, value, onStep }: { label: string; value: string; onStep: (way: 1 | -1) => void }) {
  return (
    <div className="flex flex-col items-center">
      <button type="button" onClick={() => onStep(1)} aria-label={`Later ${label}`} className={`${round} hover:bg-white/10`}>▲</button>
      <span key={value} aria-live="polite" className="pop font-serif text-5xl leading-none tabular-nums">{value}</span>
      <button type="button" onClick={() => onStep(-1)} aria-label={`Earlier ${label}`} className={`${round} hover:bg-white/10`}>▼</button>
    </div>
  );
}

type Props = {
  label: string;
  name: string;
  /** "YYYY-MM-DDTHH:mm" in India time, or "" */
  value: string;
  min?: string;
  fallbackTime: string;
  onChange: (value: string) => void;
};

export default function DateTime({ label, name, value, min, fallbackTime, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [month, setMonth] = useState("");
  const today = toInput(new Date()).slice(0, 10);
  const first = min?.slice(0, 10) ?? "";
  const day = value.slice(0, 10);
  const [hour, minute] = (value.slice(11) || fallbackTime).split(":").map(Number);
  const view = month || (day || first || today).slice(0, 7);
  const [year, number] = view.split("-").map(Number);

  const set = (nextDay: string, h = hour, m = minute) => onChange(`${nextDay}T${pad(h)}:${pad(m)}`);
  const time = (h: number, m: number) => set(day || (first > today ? first : today), h, m);
  const turn = (way: number) => setMonth(new Date(Date.UTC(year, number - 1 + way, 1)).toISOString().slice(0, 7));

  const open = () => {
    setMonth("");
    dialog.current?.showModal();
  };

  // arrow keys walk the days, as on any calendar
  const walk = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const days = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("[data-day]")];
    days[days.indexOf(document.activeElement as HTMLButtonElement) + step]?.focus();
  };

  return (
    <div>
      <span aria-hidden>{label}</span>
      <input type="hidden" name={name} value={value} />
      <button type="button" onClick={open} aria-haspopup="dialog" aria-label={`${label}: ${value ? showDate(fromInput(value)) : "choose date and time"}`} className="box !mt-1.5 flex cursor-pointer items-center justify-between gap-3 text-left short:!mt-0 short:!py-2">
        <span className={value ? "" : "text-white/50"}>{value ? showDate(fromInput(value)) : "Choose date and time"}</span>
        <svg viewBox="0 0 24 24" aria-hidden className="w-5 shrink-0 fill-none stroke-current stroke-[1.5]">
          <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm0 3h16M8 3v4m8-4v4" strokeLinecap="round" />
        </svg>
      </button>

      <dialog ref={dialog} aria-label={`${label}: date and time`} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()} className="popup no-bar m-auto max-h-[96svh] max-w-[96vw] rounded-[2rem] border border-white/15 bg-[#19181d] p-0 text-white">
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:gap-8 sm:p-6 short:flex-row short:gap-4 short:p-3">
          <div className="w-[17.5rem]">
            <div className="flex items-center justify-between">
              <button type="button" onClick={() => turn(-1)} disabled={!!first && view <= first.slice(0, 7)} aria-label="Previous month" className={`${round} hover:bg-white/10`}>‹</button>
              <p aria-live="polite" className="font-serif text-2xl">{MONTH.format(new Date(`${view}-01T00:00Z`))}</p>
              <button type="button" onClick={() => turn(1)} aria-label="Next month" className={`${round} hover:bg-white/10`}>›</button>
            </div>
            <div aria-hidden className="mt-1 grid grid-cols-7 text-center text-xs text-white/50">
              {WEEK.map((w) => <span key={w}>{w}</span>)}
            </div>
            <div key={view} onKeyDown={walk} className="step-in mt-1 grid grid-cols-7">
              {monthGrid(view).map((date, i) =>
                date ? (
                  <button key={date} type="button" data-day={date} autoFocus={date === (day || today)} disabled={!!first && date < first} onClick={() => set(date)} aria-pressed={date === day} aria-label={date} className={`${round} short:h-8 ${date === day ? "bg-heritage" : "hover:bg-white/10"} ${date === today ? "ring-1 ring-inset ring-sky" : ""}`}>
                    {Number(date.slice(8))}
                  </button>
                ) : (
                  <span key={i} />
                ),
              )}
            </div>
          </div>

          <div className="flex w-[17.5rem] flex-col justify-between gap-3 sm:w-52 short:w-48 short:gap-1">
            <div className="flex items-center justify-center gap-3 sm:flex-1">
              <Stepper label="hour" value={String(hour % 12 || 12)} onStep={(way) => time((hour + way + 24) % 24, minute)} />
              <span aria-hidden className="font-serif text-4xl">:</span>
              <Stepper label="minute" value={pad(minute)} onStep={(way) => time(hour, ((way > 0 ? Math.floor(minute / 5) + 1 : Math.ceil(minute / 5) - 1) * 5 + 60) % 60)} />
              <div className="ml-1 flex flex-col gap-1">
                {["am", "pm"].map((half, i) => (
                  <button key={half} type="button" aria-pressed={Math.floor(hour / 12) === i} onClick={() => time((hour % 12) + 12 * i, minute)} className={`${round} text-sm ${Math.floor(hour / 12) === i ? "bg-white text-ink" : "hover:bg-white/10"}`}>
                    {half}
                  </button>
                ))}
              </div>
            </div>
            <button type="button" onClick={() => { if (!value) time(hour, minute); dialog.current?.close(); }} className="btn !min-h-11 w-full bg-white text-ink">Done</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
