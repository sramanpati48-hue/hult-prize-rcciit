"use client";
import React, { startTransition, useActionState, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { saveEvent, signUpload, type State } from "./actions";
import { Spinner } from "./Forms";
import DateTime from "./DateTime";
import { makePoster, shrink, toBlob } from "./picture";
import type { EventItem } from "../../utils/db";
import { fromInput, MAX_POSTER_BYTES, showDate, toInput } from "../../utils/event";

const STEPS = ["About", "When", "Contact"];
const input = "box !mt-1.5 !py-3 short:!mt-0 short:!py-2";

// XMLHttpRequest, because fetch cannot report how much has been sent
function send(url: string, fields: Record<string, string | number>, file: Blob, onProgress: (percent: number) => void) {
  return new Promise<string>((resolve, reject) => {
    const body = new FormData();
    Object.entries(fields).forEach(([key, value]) => body.set(key, String(value)));
    body.set("file", file);
    const request = new XMLHttpRequest();
    request.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((100 * e.loaded) / e.total));
    request.onload = () => (request.status === 200 ? resolve(JSON.parse(request.responseText).public_id) : reject(new Error(request.responseText)));
    request.onerror = () => reject(new Error("network"));
    request.open("POST", url);
    request.send(body);
  });
}

// the whole screen waits: a modal dialog sits above everything and takes the clicks
function Busy({ children }: { children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  return (
    <dialog ref={dialog} onCancel={(e) => e.preventDefault()} className="m-0 h-full max-h-none w-full max-w-none place-items-center bg-black/85 p-6 text-white backdrop:bg-transparent open:grid">
      <div className="flex flex-col items-center gap-12">
        <div className="relative grid h-32 w-32 place-items-center">
          <span aria-hidden className="absolute inset-0 rounded-full border-2 border-dashed border-heritage motion-safe:animate-[spin_6s_linear_infinite]" />
          <span aria-hidden className="absolute -inset-5 rounded-full border border-white/20 motion-safe:animate-ping" />
          <Spinner />
        </div>
        <p role="alert" className="text-center font-serif text-3xl">{children}</p>
      </div>
    </dialog>
  );
}

type Props = { event?: EventItem; onSaved: (state: State) => void };

export default function EventForm({ event, onSaved }: Props) {
  const [state, action, saving] = useActionState(saveEvent, {});
  const [sent, setSent] = useState<number | null>(null); // percent of the poster uploaded
  const busy = saving || sent !== null;
  const [step, setStep] = useState(0);
  const [file, setFile] = useState<{ url: string; big: boolean } | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(event ? { width: event.width, height: event.height } : null);
  const [over, setOver] = useState(false);
  const [title, setTitle] = useState(event?.title ?? "");
  const [start, setStart] = useState(toInput(event?.start));
  const [end, setEnd] = useState(toInput(event?.end));
  const [problem, setProblem] = useState("");
  const [made, setMade] = useState<string | null>(null); // preview of the poster made from the title
  const picker = useRef<HTMLInputElement>(null);
  // no file of their own: the title makes the poster, now and whenever the title changes
  const usesDefault = !file && (!event || !!event.auto);
  const remake = usesDefault && (!event || title.trim() !== event.title);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) onSaved(state);
    // only a new result matters, not a new callback
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => void (file && URL.revokeObjectURL(file.url)), [file]);

  useEffect(() => {
    if (!remake) return;
    let current = true;
    const timer = setTimeout(() => {
      makePoster(title.trim() || "Your event").then((canvas) => current && setMade(canvas.toDataURL("image/jpeg", 0.8)));
    }, 250);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [remake, title]);

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0];
    setProblem("");
    setFile(chosen ? { url: URL.createObjectURL(chosen), big: chosen.size > MAX_POSTER_BYTES } : null);
  };

  const useDefault = () => {
    if (picker.current) picker.current.value = "";
    setFile(null);
    setProblem("");
  };

  // Steps that are not showing are hidden from the browser's own checks, so look here and jump to the problem
  const check = (scope: Element) => {
    const bad = [...scope.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea")].find((el) => !el.checkValidity());
    if (!bad) return true;
    const at = Number(bad.closest<HTMLElement>("[data-step]")?.dataset.step ?? 0);
    setStep(at);
    setProblem(`${bad.getAttribute("aria-label")}: ${bad.validationMessage}`);
    setTimeout(() => bad.focus(), 50);
    return false;
  };

  const next = () => {
    const panel = form.current?.querySelector(`[data-step="${step}"]`);
    if (step === 1 && (!start || end <= start)) return setProblem(!start || !end ? "Choose when it starts and ends." : "The event must end after it starts.");
    if (panel && check(panel)) {
      setProblem("");
      setStep(step + 1);
    }
  };

  // Submitted by hand so the fields keep their text when the server reports a problem
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    if (step < STEPS.length - 1) return next();
    if (!check(e.currentTarget)) return;
    if (!start || end <= start) {
      setStep(1);
      return setProblem(!start || !end ? "Choose when it starts and ends." : "The event must end after it starts.");
    }
    if (file?.big) return setProblem("The poster must be 10 MB or smaller.");
    setProblem("");
    const data = new FormData(e.currentTarget);
    const chosen = data.get("poster") as File;
    data.delete("poster"); // it goes to Cloudinary, not to this server
    if (chosen.size || remake) {
      setSent(0);
      try {
        const [ticket, picture] = await Promise.all([signUpload(), chosen.size ? shrink(chosen) : makePoster(title).then((canvas) => toBlob(canvas, "image/jpeg", 0.9))]);
        if (!ticket) throw new Error("no ticket");
        data.set("posterId", await send(ticket.url, ticket.fields, picture, setSent));
        if (!chosen.size) data.set("auto", "1");
      } catch (error) {
        console.error(error);
        setSent(null);
        return setProblem("The poster could not be uploaded. Check the file, your connection and the Cloudinary details.");
      }
    }
    startTransition(() => {
      setSent(null);
      action(data);
    });
  };

  const lasts = (hours: number) => setEnd(toInput(new Date(+fromInput(start) + hours * 3_600_000)));

  const src = file?.url ?? (remake ? made : (event?.poster ?? null));
  const ratio = size ? size.width / size.height : 1;
  const note = file?.big
    ? "That file is over 10 MB. Choose a smaller one."
    : file && size
      ? `${size.width} × ${size.height}`
      : "Optional. Any size up to 10 MB, square or 4:5 looks best.";
  // on phones each step has the screen to itself; the poster belongs to the first one
  const slide = (i: number) => ({ "data-step": i, className: step === i ? "step-in space-y-3 short:space-y-1.5" : "hidden" });

  return (
    <form ref={form} onSubmit={submit} noValidate className="no-bar relative flex h-full min-h-0 flex-col gap-4 overflow-y-auto lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-16 short:grid short:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] short:grid-rows-[minmax(0,1fr)] short:gap-5">
      {event && <input type="hidden" name="id" value={event.id} />}

      {/* the poster, on a stage that is as large as the room allows */}
      <div className={`${step ? "max-lg:hidden max-lg:short:flex" : ""} flex min-h-36 flex-1 flex-col lg:min-h-0`}>
        <div className="relative min-h-0 flex-1 [container-type:size]">
          <div className="absolute inset-0 grid place-items-center">
            <label
              className={`group relative block overflow-hidden rounded-3xl border-2 bg-night/60 transition-[border-color,scale,rotate] duration-500 focus-within:border-white hover:border-white ${over ? "scale-[1.04] -rotate-2 border-white" : "border-white/25"} ${usesDefault ? "border-dashed" : ""}`}
              style={{ aspectRatio: ratio, width: `min(100cqw, ${100 * ratio}cqh)` }}
            >
              {src && (
                <Image
                  key={file?.url ?? "made"}
                  src={src}
                  alt="Poster preview"
                  fill
                  unoptimized
                  onLoad={(e) => setSize({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
                  className="pop object-contain"
                />
              )}
              <span className={`absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-night/85 px-4 py-2 text-sm transition-opacity ${usesDefault ? "" : "opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"}`}>
                {usesDefault ? "Drop or choose a poster" : "Change poster"}
              </span>
              <input
                ref={picker}
                name="poster"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-label="Poster"
                onChange={pick}
                onDragEnter={() => setOver(true)}
                onDragLeave={() => setOver(false)}
                onDrop={() => setOver(false)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm">
          <p aria-live="polite" className={`px-1 py-1 text-center ${file?.big ? "text-heritage" : "text-white/80"}`}>{note}</p>
          {file && (
            <button type="button" onClick={useDefault} className="cursor-pointer rounded-full border border-white/30 px-4 py-1 hover:border-white">Remove</button>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-col lg:min-h-0 lg:shrink lg:justify-center short:min-h-0">
        <ol className="flex items-baseline gap-6">
          {STEPS.map((name, i) => (
            <li key={name}>
              <button type="button" onClick={() => (i < step ? setStep(i) : i === step + 1 && next())} aria-current={i === step ? "step" : undefined} className={`min-h-11 cursor-pointer font-serif leading-none transition-[font-size,color] duration-500 short:min-h-6 ${i === step ? "text-4xl text-white short:text-2xl" : "text-2xl text-white/45 hover:text-white/80 short:text-lg"}`}>
                {name}
              </button>
            </li>
          ))}
        </ol>

        <div className="no-bar mt-3 short:mt-0 min-h-0 overflow-y-auto p-1">
          <div {...slide(0)}>
            <input name="title" required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Event name" placeholder="Event name" autoComplete="off" className="bare w-full rounded-2xl bg-transparent px-3 py-1 font-serif text-[clamp(2rem,min(5vw,8svh),4.25rem)] leading-tight outline-none transition-colors placeholder:text-white/35 hover:bg-white/5 focus:bg-white/10" />
            <textarea name="description" required maxLength={4000} defaultValue={event?.description} aria-label="Description" placeholder="Who should come, and what will happen?" className="box !mt-3 h-[clamp(3.5rem,14svh,13rem)] resize-none" />
          </div>

          <div {...slide(1)}>
            <DateTime label="Starts" name="start" value={start} fallbackTime="10:00" onChange={(v) => { setStart(v); setProblem(""); }} />
            <DateTime label="Ends" name="end" value={end} min={start} fallbackTime="17:00" onChange={(v) => { setEnd(v); setProblem(""); }} />
            <div className="flex flex-wrap gap-2">
              {[["2 hours", 2], ["Half a day", 4], ["1 day", 24], ["2 days", 48]].map(([label, hours]) => (
                <button key={label} type="button" disabled={!start} onClick={() => lasts(Number(hours))} className="min-h-11 cursor-pointer rounded-full border border-white/25 px-4 text-sm transition-[background-color,color,scale] hover:bg-white hover:text-ink active:scale-95 disabled:pointer-events-none disabled:opacity-40">
                  {label}
                </button>
              ))}
            </div>
            <p className="text-sm text-white/60">{start && end > start ? `Leaves the home page on ${showDate(fromInput(end))}.` : "India time. The event leaves the home page when it ends."}</p>
          </div>

          <div {...slide(2)}>
            {[1, 2].map((n) => (
              <div key={n} className="grid grid-cols-2 gap-2">
                <input name={`contact${n}Name`} required={n === 1} maxLength={80} defaultValue={event?.contacts[n - 1]?.name} aria-label={`Contact ${n} name`} placeholder={n === 1 ? "Contact name" : "Second (optional)"} className={input} />
                <input name={`contact${n}Phone`} type="tel" required={n === 1} maxLength={20} defaultValue={event?.contacts[n - 1]?.phone} aria-label={`Contact ${n} phone`} placeholder={n === 1 ? "Phone number" : "Phone (optional)"} className={input} />
              </div>
            ))}
            <input name="link" type="url" required maxLength={500} defaultValue={event?.link} aria-label="Registration link" placeholder="Registration link, https://" className={input} />
          </div>
        </div>

        <p role="status" className="min-h-6 py-1 text-sm short:min-h-0 short:py-0.5 text-heritage">{problem || state.error}</p>
        <div className="flex gap-2">
          {step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)} className="btn border border-white/25 !px-6">Back</button>
          )}
          {step < STEPS.length - 1 ? (
            <button key="next" type="button" onClick={next} className="btn ml-auto bg-white !px-12 text-ink">Next</button>
          ) : (
            <button key="save" type="submit" disabled={busy} className="btn ml-auto bg-white !px-10 text-ink">{event ? "Save changes" : "Create event"}</button>
          )}
        </div>
      </div>

      {busy && <Busy>{`${event ? "Saving" : "Creating"} your event${sent !== null ? `, ${sent}%` : ""}`}</Busy>}
    </form>
  );
}
