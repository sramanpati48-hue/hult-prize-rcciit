"use client";
import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryItem } from "../utils/data";

type Props = {
  items: GalleryItem[];
  immediate?: boolean;
  marquee?: boolean;
  header?: React.ReactNode;
};

type ViewerState = {
  index: number;
  dir: 1 | -1 | 0;
};

export default function GalleryGrid({ items, immediate = false, marquee = false, header }: Props) {
  const stageId = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const primaryBtnRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const swipeStartX = useRef<number | null>(null);
  const offscreenRef = useRef(false);
  const interactingRef = useRef(false);
  const rateRef = useRef(1);
  const targetRateRef = useRef(1);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);
  const [viewer, setViewer] = useState<ViewerState | null>(null);

  const indexById = useMemo(() => {
    const map = new Map<string, number>();
    items.forEach((item, i) => map.set(item.id, i));
    return map;
  }, [items]);

  // Smooth exponential playbackRate damping so hovering or focusing coasts the marquee gently to rest
  const driveInertia = useCallback(() => {
    const node = stageRef.current;
    if (!node) {
      rafRef.current = null;
      return;
    }

    const anims = Array.from(node.querySelectorAll(".gallery-track")).flatMap((el) => el.getAnimations());

    if (!anims.length) {
      rafRef.current = null;
      return;
    }

    const tick = (now: number) => {
      const dt = lastTimeRef.current ? Math.min((now - lastTimeRef.current) / 1000, 0.05) : 1 / 60;
      lastTimeRef.current = now;
      const target = targetRateRef.current;
      // Weighted deceleration (~0.7s coast to rest) and softer glide back up to cruise speed
      const speed = target === 0 ? 6.2 : 3.8;
      const alpha = 1 - Math.exp(-dt * speed);
      const next = rateRef.current + (target - rateRef.current) * alpha;
      const settled = Math.abs(target - next) < 0.002;
      rateRef.current = settled ? target : next;

      for (const anim of anims) {
        anim.playbackRate = rateRef.current;
      }

      if (settled) {
        lastTimeRef.current = 0;
        rafRef.current = null;
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    if (rafRef.current === null) {
      lastTimeRef.current = 0;
      rafRef.current = requestAnimationFrame(tick);
    }
  }, []);

  const syncTargetRate = useCallback(() => {
    targetRateRef.current = offscreenRef.current || interactingRef.current ? 0 : 1;
    driveInertia();
  }, [driveInertia]);

  // Opt into JS inertia damping (keeps CSS instant pause as no-JS fallback) and pause when offscreen
  useEffect(() => {
    if (!marquee || !stageRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = stageRef.current;
    node.dataset.inertia = "ready";

    const updateInteraction = (e?: Event) => {
      if (e instanceof PointerEvent && e.pointerType === "touch") return;
      if (e?.type === "pointerout" || e?.type === "focusout") {
        const related = (e as PointerEvent | FocusEvent).relatedTarget;
        if (related instanceof Element && related.closest(".gallery-card") && node.contains(related)) {
          return;
        }
      }
      if (e?.type === "focusin") {
        const target = e.target instanceof Element ? e.target.closest(".gallery-card") : null;
        interactingRef.current = Boolean(target?.matches(":focus-visible"));
      } else if (e?.type === "pointerover") {
        interactingRef.current = e.target instanceof Element && Boolean(e.target.closest(".gallery-card"));
      } else {
        interactingRef.current = Boolean(node.querySelector(".gallery-card:hover, .gallery-card:focus-visible"));
      }
      syncTargetRate();
    };

    node.addEventListener("pointerover", updateInteraction);
    node.addEventListener("pointerout", updateInteraction);
    node.addEventListener("focusin", updateInteraction);
    node.addEventListener("focusout", updateInteraction);

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        ([entry]) => {
          offscreenRef.current = !entry.isIntersecting;
          syncTargetRate();
        },
        { rootMargin: "120px 0px" },
      );
      observer.observe(node);
    }

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => {
      if (mq.matches) {
        delete node.dataset.inertia;
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      } else {
        node.dataset.inertia = "ready";
        syncTargetRate();
      }
    };
    mq.addEventListener("change", onMotionChange);

    return () => {
      delete node.dataset.inertia;
      node.removeEventListener("pointerover", updateInteraction);
      node.removeEventListener("pointerout", updateInteraction);
      node.removeEventListener("focusin", updateInteraction);
      node.removeEventListener("focusout", updateInteraction);
      observer?.disconnect();
      mq.removeEventListener("change", onMotionChange);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [marquee, syncTargetRate]);

  const openViewer = (index: number) => {
    setViewer({ index, dir: 0 });
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      closeBtnRef.current?.focus({ preventScroll: true });
    }
  };

  const closeViewer = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
  };

  const handleDialogClose = () => {
    if (viewer !== null) {
      const target = items[viewer.index];
      if (target) primaryBtnRefs.current.get(target.id)?.focus({ preventScroll: true });
    }
    setViewer(null);
  };

  const goToViewer = (nextIndex: number) => {
    setViewer((prev) => {
      if (!prev || nextIndex === prev.index) return prev;
      return { index: nextIndex, dir: nextIndex > prev.index ? 1 : -1 };
    });
  };

  const stepViewer = (delta: 1 | -1) => {
    if (!items.length) return;
    setViewer((prev) => {
      if (!prev) return { index: 0, dir: 0 };
      return { index: (prev.index + delta + items.length) % items.length, dir: delta };
    });
  };

  const handleDialogKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (items.length < 2) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepViewer(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepViewer(1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goToViewer(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goToViewer(items.length - 1);
    }
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    swipeStartX.current = e.clientX;
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null || items.length < 2) return;
    const dx = e.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(dx) >= 48) {
      stepViewer(dx < 0 ? 1 : -1);
    }
  };

  if (!items.length) {
    return (
      <>
        {header && <div className="wrap relative z-20">{header}</div>}
        <div className="wrap py-24 text-center">
          <p className="font-serif text-[clamp(2rem,4vw,3rem)] leading-tight text-white/80">
            Photos coming soon
          </p>
        </div>
      </>
    );
  }

  const renderCard = (
    item: GalleryItem,
    index: number,
    isMarquee: boolean,
    isClone = false,
    keyPrefix = "",
  ) => {
    const isWide = Boolean(item.wide);
    const realIndex = indexById.get(item.id) ?? 0;
    const cardClass = isMarquee
      ? isWide
        ? "gallery-card gallery-card-wide group"
        : "gallery-card group"
      : "gallery-card gallery-card-grid group";

    return (
      <li
        key={`${keyPrefix}${item.id}`}
        className={`shrink-0 ${!isMarquee && isWide ? "sm:col-span-2 md:col-span-2" : ""} ${
          !isMarquee && immediate ? "rise-in" : ""
        }`}
        style={!isMarquee && immediate ? { animationDelay: `${Math.min(index * 60, 360)}ms` } : undefined}
        data-fade={!isMarquee && !immediate ? true : undefined}
      >
        <button
          ref={
            !isClone
              ? (el) => {
                  if (el) primaryBtnRefs.current.set(item.id, el);
                  else primaryBtnRefs.current.delete(item.id);
                }
              : undefined
          }
          type="button"
          tabIndex={isClone ? -1 : 0}
          aria-label={isClone ? undefined : `Inspect photograph: ${item.alt}`}
          onClick={() => openViewer(realIndex)}
          className={cardClass}
        >
          <Image
            src={item.src}
            alt={isClone ? "" : item.alt}
            fill
            loading={isMarquee ? "eager" : undefined}
            sizes={
              isWide
                ? "(min-width: 1024px) 34rem, (min-width: 768px) 30rem, 23rem"
                : "(min-width: 1024px) 29rem, (min-width: 768px) 26rem, 20rem"
            }
            className="object-cover object-[50%_24%]"
          />
        </button>
      </li>
    );
  };

  const mid = Math.ceil(items.length / 2);
  const rows = [items.slice(0, mid), items.slice(mid)].filter((r) => r.length > 0);
  const activeIndex = viewer?.index ?? null;
  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <>
      {header && <div className="wrap relative z-20">{header}</div>}

      {marquee ? (
        <div className="relative z-20 mt-10 md:mt-14">
          <div id={stageId} ref={stageRef} className="gallery-stage">
            <div className="gallery-marquee">
              {rows.map((row, rowIdx) => {
                const isReverse = rowIdx === 1;
                // Four copies per track: index 0 is accessible, clones keep ultrawide seamless (-50% loop)
                return (
                  <div
                    key={rowIdx}
                    className={`gallery-track ${isReverse ? "gallery-track-right" : "gallery-track-left"}`}
                    style={
                      {
                        "--marquee-duration": isReverse ? "58s" : "50s",
                        "--marquee-delay": isReverse ? "-16s" : "0s",
                      } as React.CSSProperties
                    }
                  >
                    <ul className="gallery-row">
                      {row.map((item, i) => renderCard(item, i, true, false, `p-${i}-`))}
                    </ul>
                    <ul aria-hidden className="gallery-row gallery-clone">
                      {row.map((item, i) => renderCard(item, i, true, true, `c1-${i}-`))}
                    </ul>
                    <ul aria-hidden className="gallery-row gallery-clone">
                      {row.map((item, i) => renderCard(item, i, true, true, `c2-${i}-`))}
                    </ul>
                    <ul aria-hidden className="gallery-row gallery-clone">
                      {row.map((item, i) => renderCard(item, i, true, true, `c3-${i}-`))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-20 mt-10 md:mt-14">
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 md:gap-5">
            {items.map((item, i) => renderCard(item, i, false))}
          </ul>
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-label="Gallery photograph viewer"
        onClose={handleDialogClose}
        onKeyDown={handleDialogKeyDown}
        className="gallery-lightbox"
      >
        {activeItem && activeIndex !== null && viewer && (
          <div
            className="gallery-lightbox-shell"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeViewer();
            }}
          >
            {/* Minimal top bar: only the Close action */}
            <header
              className="gallery-lightbox-top"
              onClick={(e) => {
                if (e.target === e.currentTarget) closeViewer();
              }}
            >
              <button
                ref={closeBtnRef}
                type="button"
                aria-label="Close photograph viewer"
                onClick={closeViewer}
                className="gallery-lightbox-close"
              >
                <span>Close</span>
                <X size={16} aria-hidden />
              </button>
            </header>

            {/* Full-bleed borderless cinema stage with flanking arrows */}
            <div
              className="gallery-lightbox-stage"
              onPointerDown={handleStagePointerDown}
              onPointerUp={handleStagePointerUp}
              onClick={(e) => {
                if (e.target === e.currentTarget) closeViewer();
              }}
            >
              {items.length > 1 && (
                <button
                  type="button"
                  aria-label="Previous photograph"
                  onClick={() => stepViewer(-1)}
                  className="gallery-lightbox-nav"
                >
                  <ChevronLeft size={20} aria-hidden />
                </button>
              )}

              <figure
                key={activeItem.id}
                data-dir={viewer.dir > 0 ? "next" : viewer.dir < 0 ? "prev" : "fade"}
                onClick={(e) => {
                  if (e.target === e.currentTarget) closeViewer();
                }}
                className="gallery-lightbox-figure"
              >
                <div className="gallery-lightbox-frame">
                  <Image
                    src={activeItem.src}
                    alt={activeItem.alt}
                    fill
                    priority
                    sizes="(min-width: 1280px) 82vw, (min-width: 768px) 86vw, 94vw"
                    className="object-contain"
                  />
                </div>
              </figure>

              {items.length > 1 && (
                <button
                  type="button"
                  aria-label="Next photograph"
                  onClick={() => stepViewer(1)}
                  className="gallery-lightbox-nav"
                >
                  <ChevronRight size={20} aria-hidden />
                </button>
              )}
            </div>

            {items.length > 1 && (
              <div
                className="gallery-lightbox-mobile-nav md:hidden"
                onClick={(e) => {
                  if (e.target === e.currentTarget) closeViewer();
                }}
              >
                <button
                  type="button"
                  aria-label="Previous photograph"
                  onClick={() => stepViewer(-1)}
                  className="gallery-lightbox-btn"
                >
                  <ChevronLeft size={18} aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Next photograph"
                  onClick={() => stepViewer(1)}
                  className="gallery-lightbox-btn"
                >
                  <ChevronRight size={18} aria-hidden />
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
