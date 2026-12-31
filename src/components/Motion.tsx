"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/*
 * Smooth scroll and all scroll motion, driven by data- attributes so sections stay server components.
 * The page is complete without it: reduced motion shows everything in place.
 */
export default function Motion() {
  // Scrollbar is only painted while the page is moving
  useEffect(() => {
    const root = document.documentElement;
    let timer: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      root.classList.add("scrolling");
      clearTimeout(timer);
      timer = setTimeout(() => root.classList.remove("scrolling"), 900);
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      removeEventListener("scroll", onScroll);
    };
  }, []);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    const all = (s: string) => gsap.utils.toArray<HTMLElement>(s);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ anchors: true, lerp: 0.085, virtualScroll: () => !document.querySelector("dialog[open]") });
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf, false, true); // before anything that reads positions
      gsap.ticker.lagSmoothing(0);

      // Headings rise line by line out of a mask
      all("[data-split]").forEach((el) => {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) => gsap.from(self.lines, { yPercent: 110, duration: 1.3, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } }),
        });
      });

      ScrollTrigger.batch("[data-fade]", {
        start: "top 92%",
        once: true,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.08, ease: "expo.out" }),
      });
      gsap.set("[data-fade]", { autoAlpha: 0 });

      all("[data-count]").forEach((el) => {
        gsap.from(el, { textContent: 0, snap: { textContent: 1 }, duration: 2.2, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });

      // The arches rise out of the floor as the section arrives
      if (document.getElementById("how")) gsap.from("[data-rise]", { yPercent: 100, stagger: 0.12, ease: "none", scrollTrigger: { trigger: "#how", start: "top 85%", end: "top top", scrub: true } });

      // Headline halves slide in from opposite sides around the photo
      all("[data-slide]").forEach((el) => {
        gsap.from(el, { x: () => innerWidth * 0.3 * Number(el.dataset.slide), ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 40%", scrub: true, invalidateOnRefresh: true } });
      });
      all("[data-grow]").forEach((el) => {
        gsap.from(el, { scale: 0.85, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "center 55%", scrub: true } });
      });

      // Lines drawn across as you reach them
      all("[data-line]").forEach((el) => {
        gsap.from(el, { scaleX: 0, transformOrigin: "left", duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 94%", once: true } });
      });

      // Footer name stands up letter by letter
      all("[data-letters]").forEach((el) => {
        const { chars } = SplitText.create(el, { type: "chars", mask: "chars" });
        gsap.from(chars, { yPercent: 100, stagger: 0.06, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } });
      });

      return () => {
        gsap.ticker.remove(raf);
        lenis.destroy();
      };
    });

    // The opening: first screen leaves, the statement inks in word by word
    if (!document.getElementById("home")) return;
    gsap
      .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: "#home", start: "top top", end: "bottom bottom", scrub: true } })
      .to("[data-one]", { autoAlpha: 0, y: "-12vh", duration: 0.3 }, 0)
      .to("[data-big]", { autoAlpha: 0, x: "-30vw", duration: 0.3 }, 0)
      .to("[data-halo]", { opacity: 0, duration: 0.2 }, 0)
      .fromTo("[data-two]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, 0.5)
      .fromTo("[data-word]", { opacity: 0.16 }, { opacity: 1, duration: 0.05, stagger: 0.33 / 30 }, 0.54)
      .set({}, {}, 1);
  });

  return null;
}
