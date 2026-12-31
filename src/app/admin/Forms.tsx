"use client";
import React, { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { login } from "./actions";

export const Spinner = () => <span aria-hidden className="h-4 w-4 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />;

export function LoginForm() {
  const [state, action, busy] = useActionState(login, {});
  const [visible, setVisible] = useState(false);
  const row = useRef<HTMLDivElement>(null);

  // the field shakes its head at a wrong password
  useEffect(() => {
    if (!state.error || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    row.current?.animate({ translate: ["0", "-10px", "9px", "-6px", "4px", "0"] }, 450);
  }, [state]);

  return (
    <form action={action} className="mt-8 w-full short:mt-3">
      <div ref={row} className="relative">
        <input name="password" type={visible ? "text" : "password"} required autoComplete="current-password" aria-label="Password" placeholder="Password" className="box !mt-0 !rounded-full !pl-6 !pr-20" />
        <button type="button" onClick={() => setVisible(!visible)} aria-pressed={visible} aria-label="Show password" className="absolute inset-y-0 right-2 cursor-pointer px-4 text-sm text-white/60 hover:text-white">
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      <button type="submit" disabled={busy} className="btn mt-3 w-full bg-white text-ink disabled:opacity-70">
        {busy && <Spinner />}
        {busy ? "Signing in" : "Sign in"}
      </button>
      <p role="status" className="mt-2 min-h-6 text-center text-heritage">{state.error}</p>
    </form>
  );
}

/** Sits inside a form: moves at once when pressed, then the server confirms */
export function Switch({ on, label }: { on: boolean; label: string }) {
  const { pending } = useFormStatus();
  const shown = pending ? !on : on;
  return (
    <button type="submit" role="switch" aria-checked={on} aria-busy={pending} disabled={pending} className="group flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 text-left">
      {label}
      <span aria-hidden className={`flex h-7 w-12 shrink-0 rounded-full p-1 transition-colors duration-300 ${shown ? "bg-heritage" : "bg-white/15 group-hover:bg-white/25"}`}>
        <span className={`h-5 w-5 rounded-full bg-white transition-[translate] duration-500 ease-[cubic-bezier(.34,1.5,.64,1)] ${shown ? "translate-x-5" : ""}`} />
      </span>
    </button>
  );
}
