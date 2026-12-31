import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";

const LINKS = [
  ["Instagram", "https://www.instagram.com/hp.rcciit/"],
  ["LinkedIn", "https://www.linkedin.com/company/hult-prize-rcc-institute-of-information-technology"],
];

export default function Footer() {
  return (
    <footer className="relative z-20 overflow-hidden pt-14 text-white/70">
      <div className="wrap flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Image src="/logo.webp" alt="Hult Prize" width={90} height={55} />
          <span className="h-10 w-px bg-white/25" />
          <Image src="/rcc_logo.png" alt="" width={31} height={55} />
          <p>RCC Institute of<br />Information Technology</p>
        </div>
        <ul className="flex gap-8">
          {LINKS.map(([label, href]) => (
            <li key={label}><a href={href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">{label}</a></li>
          ))}
          <li><Link href="/admin" prefetch={false} className="transition-colors hover:text-white">Admin</Link></li>
        </ul>
        <p>© {new Date().getFullYear()} Hult Prize at RCCIIT</p>
      </div>
      <p data-letters aria-hidden className="mt-10 whitespace-nowrap pb-[.1em] text-center font-serif text-[23vw] leading-[.95] tracking-[-0.03em] text-white">
        Hult Prize
      </p>
      <p className="flex items-center justify-center gap-1.5 px-5 pb-8 pt-4 text-center text-white/70">
        Designed with <Heart size={16} role="img" aria-label="love" className="fill-white text-white" /> by the Tech Team ’2026-27
      </p>
    </footer>
  );
}
