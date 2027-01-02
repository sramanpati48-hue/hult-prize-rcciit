"use client";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { id: "about", label: "About" },
  { id: "events", label: "Events" },
  { id: "how", label: "How it works" },
  { id: "gallery", label: "Gallery" },
  { id: "team", label: "Team" },
  { id: "partner", label: "Partner" },
  { id: "contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [seen, setActive] = useState("");
  const pathname = usePathname();
  const home = pathname === "/";
  const active = home ? seen : pathname.startsWith("/gallery") ? "gallery" : pathname.startsWith("/events") ? "events" : "";
  // Events has its own page; the rest are sections of the home page
  const href = (id: string) => (id === "events" ? "/events" : home ? `#${id}` : `/#${id}`);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [time, setTime] = useState("");
  const [hover, setHover] = useState("");
  const links = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  // One pill glides to the link you point at, and rests on the section you are in
  useEffect(() => {
    const el = pill.current!;
    const link = links.current!.querySelector<HTMLElement>(`a[data-nav="${hover || active}"]`);
    // appear in place rather than sliding in from the far left
    el.style.transitionProperty = el.style.opacity === "1" ? "translate, width, opacity, background-color" : "opacity";
    el.style.opacity = link ? "1" : "0";
    el.dataset.hover = String(Boolean(hover));
    if (!link) return;
    el.style.translate = `${link.offsetLeft}px 0`;
    el.style.width = `${link.offsetWidth}px`;
  }, [hover, active]);

  useEffect(() => {
    const tick = () => setTime(new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()));
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);

  // Get out of the way on the way down, come back on the way up
  useEffect(() => {
    let last = scrollY;
    const onScroll = () => {
      if (Math.abs(scrollY - last) < 8) return;
      setHidden(scrollY > last && scrollY > innerHeight * 3);
      // see-through over the home page's opening, solid as soon as other pages move
      setSolid(scrollY > (location.pathname === "/" ? innerHeight * 2.4 : 8));
      last = scrollY;
    };
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll("main section[id]").forEach((s) => observer.observe(s));
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("overflow-hidden", open);
    return () => document.documentElement.classList.remove("overflow-hidden"); // the menu may leave the page with us
  }, [open]);

  return (
    <header
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      onFocus={() => setHidden(false)}
      className={`fixed inset-x-[var(--frame)] top-[var(--frame)] z-50 transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] ${hidden && !open ? "-translate-y-full" : ""}`}
    >
      <div className={`relative z-10 flex items-center justify-between gap-4 border-b border-white/15 px-5 py-3 text-sm transition-colors duration-500 md:px-8 ${solid && !open ? "bg-night/75 backdrop-blur-md" : ""}`}>
        <Link href={home ? "#home" : "/"} onClick={() => setOpen(false)} className="flex items-center gap-3">
          <Image src="/logo.webp" alt="Hult Prize RCCIIT, back to top" width={62} height={38} preload />
          <span aria-hidden className="h-8 w-px bg-white/25" />
          <Image src="/rcc_logo.png" alt="RCC Institute of Information Technology" width={25} height={44} preload />
        </Link>

        <nav ref={links} aria-label="Main" onPointerLeave={() => setHover("")} onBlur={() => setHover("")} className="relative hidden gap-1 lg:flex">
          <span ref={pill} aria-hidden className="absolute inset-y-0 left-0 rounded-full bg-white/10 opacity-0 duration-500 ease-[cubic-bezier(.34,1.25,.64,1)] data-[hover=true]:bg-heritage" />
          {navItems.map((n) => (
            <Link
              key={n.id}
              href={href(n.id)}
              data-nav={n.id}
              aria-current={active === n.id ? "location" : undefined}
              onPointerEnter={() => setHover(n.id)}
              onFocus={() => setHover(n.id)}
              className="relative px-4 py-2 text-white/75 transition-colors duration-300 hover:text-white focus-visible:text-white aria-[current]:text-white"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <p className="hidden tabular-nums text-white/70 lg:block">Kolkata {time}</p>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="h-11 rounded-full border border-white/40 px-5 lg:hidden">
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <nav
        aria-label="Main"
        inert={!open}
        className={`fixed inset-0 flex h-[100dvh] flex-col justify-center gap-3 bg-night px-8 transition-[clip-path] duration-700 ease-[cubic-bezier(.76,0,.24,1)] lg:hidden ${open ? "[clip-path:circle(150%_at_90%_5%)]" : "[clip-path:circle(0%_at_90%_5%)]"}`}
      >
        {navItems.map((n) => (
          <Link key={n.id} href={href(n.id)} onClick={() => setOpen(false)} className="font-serif text-5xl">{n.label}</Link>
        ))}
      </nav>
    </header>
  );
}
