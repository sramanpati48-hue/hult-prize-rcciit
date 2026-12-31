import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { isAdmin } from "../../utils/auth";
import { listEvents, type EventItem } from "../../utils/db";
import { LoginForm } from "./Forms";
import Studio from "./Studio";
import Fluid from "./Fluid";

// always rendered per request: it depends on the session cookie
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin - Hult Prize RCCIIT", robots: { index: false } };

export default async function Admin() {
  if (await isAdmin()) {
    let list: EventItem[] = [];
    let offline = false;
    try {
      list = await listEvents();
    } catch (error) {
      console.error(error);
      offline = true;
    }
    return <Studio list={list} offline={offline} />;
  }

  return (
    <main className="relative isolate">
      <Fluid />
      <div className="wrap no-bar flex h-svh flex-col overflow-y-auto py-4 md:py-7">
      <header className="flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/logo.webp" alt="Hult Prize RCCIIT, home" width={62} height={38} preload />
          <Image src="/rcc_logo.png" alt="" width={25} height={44} />
        </Link>
        <Link href="/" className="inline-flex min-h-11 items-center rounded-full border border-white/20 bg-night/70 px-5 transition-colors hover:border-heritage">View website</Link>
      </header>

      <div className="m-auto w-full max-w-md py-3 short:max-w-sm short:py-1">
        {/* the door: the same arch as the four steps on the website */}
        <div className="rise-in flex flex-col items-center rounded-t-[14rem] rounded-b-[2.5rem] border border-white/15 bg-[#19181d] px-7 pb-6 pt-[min(4rem,7svh)] sm:px-10 short:rounded-3xl short:pt-3">
          <div className="relative grid w-[min(9rem,17svh)] place-items-center short:hidden">
            <span aria-hidden className="absolute -inset-5 rounded-full border border-dashed border-heritage/60 motion-safe:animate-[spin_30s_linear_infinite]" />
            <span aria-hidden className="absolute -inset-10 rounded-full border border-white/10" />
            <div className="socket grid w-full place-items-center" data-on>
              <Image src="/logo.webp" alt="" width={96} height={59} className="h-auto w-2/3" />
            </div>
          </div>
          <h1 className="mt-[min(4rem,7svh)] font-serif text-[clamp(2.5rem,8svh,3.75rem)] leading-none short:mt-0">Admin</h1>
          <p className="mt-3 text-center text-white/60 short:hidden">Sign in to publish events on the chapter website.</p>
          {process.env.ADMIN_PASSWORD ? <LoginForm /> : <p className="mt-8 text-center text-white/70">Set ADMIN_PASSWORD in .env and restart the server.</p>}
        </div>
      </div>
      </div>
    </main>
  );
}
