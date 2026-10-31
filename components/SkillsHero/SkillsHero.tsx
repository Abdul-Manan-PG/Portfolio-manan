"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  MARQUEE_ROWS,
  ROW_SPEEDS,
  ROW_DIRECTIONS,
} from "@/lib/skills";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useLoader } from "@/components/Providers";
import { generateLandingSpots } from "./pileGenerator";
import styles from "./SkillsHero.module.css";

/* ===================================================================
 * TUNABLES (Adjust scroll feel, timings, and pile density here)
 * =================================================================== */
const SCROLL_LENGTH = "300vh";
const PILE_COUNT_DESKTOP = 48;
const PILE_COUNT_MOBILE = 20;
const FALL_START = 0.10;
const FALL_END = 0.65;
const MAX_ROTATION = 18; // degrees (-18 to +18)
const MAX_X_DRIFT = 30; // pixels (-30 to +30)

export function SkillsHero() {
  const { loaderDone } = useLoader();
  const prefersReducedMotion = useReducedMotion();
  const [portraitSrc, setPortraitSrc] = useState("/images/hero-portrait.png");

  // DOM element references
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const groundShadowRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);

  // Hero text element refs
  const roleTextRef = useRef<HTMLHeadingElement>(null);
  const introTextRef = useRef<HTMLParagraphElement>(null);
  const rightHeadRef = useRef<HTMLHeadingElement>(null);
  const ctaButtonsRef = useRef<HTMLDivElement>(null);

  // Task 1: Dynamically measured row count and padding
  const [layoutState, setLayoutState] = useState<{
    rowCount: number;
    stackPaddingY: number;
    cardHeight: number;
    stageWidth: number;
    stageHeight: number;
  }>({
    rowCount: 8,
    stackPaddingY: 0,
    cardHeight: 96,
    stageWidth: 1920,
    stageHeight: 1080,
  });

  /* -----------------------------------------------------------------
   * TASK 1: Dynamic row calculation via ResizeObserver
   * rows = Math.floor((sectionHeight + gap) / (cardHeight + gap))
   * Ensures no row is ever cut in half at top or bottom.
   * --------------------------------------------------------------- */
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const measureLayout = () => {
      const width = stageEl.clientWidth || window.innerWidth;
      const height = stageEl.clientHeight || window.innerHeight;

      // Card height from CSS variables per breakpoint
      const isMobile = width <= 640;
      const isTablet = width <= 1024 && !isMobile;
      const cardH = isMobile ? 64 : isTablet ? 80 : 96;
      const gap = 8;

      // Calculate whole rows that fit completely
      let rows = Math.floor((height + gap) / (cardH + gap));

      // Mobile constraint: 5 rows max
      if (isMobile) {
        rows = Math.min(5, rows);
      }
      rows = Math.max(3, rows);

      // Remaining vertical space split equally as top and bottom padding
      const totalStackH = rows * cardH + (rows - 1) * gap;
      const paddingY = Math.max(0, Math.floor((height - totalStackH) / 2));

      setLayoutState({
        rowCount: rows,
        stackPaddingY: paddingY,
        cardHeight: cardH,
        stageWidth: width,
        stageHeight: height,
      });
    };

    measureLayout();

    const ro = new ResizeObserver(() => {
      measureLayout();
    });
    ro.observe(stageEl);

    const handleOrientation = () => {
      setTimeout(measureLayout, 100);
    };
    window.addEventListener("orientationchange", handleOrientation);

    return () => {
      ro.disconnect();
      window.removeEventListener("orientationchange", handleOrientation);
    };
  }, []);

  // Filter the rows to render based on dynamically computed rowCount
  const activeRows = useMemo(() => {
    const count = layoutState.rowCount;
    const rows = [];
    for (let i = 0; i < count; i++) {
      // Loop through MARQUEE_ROWS pattern
      const rowSkills = MARQUEE_ROWS[i % MARQUEE_ROWS.length];
      const direction = ROW_DIRECTIONS[i % ROW_DIRECTIONS.length];
      const speed = ROW_SPEEDS[i % ROW_SPEEDS.length];
      rows.push({
        index: i,
        skills: rowSkills,
        direction,
        speed,
      });
    }
    return rows;
  }, [layoutState.rowCount]);

  /* -----------------------------------------------------------------
   * TASK 2: Scroll-Driven "Skills Fall, Hero Appears" Master Timeline
   * --------------------------------------------------------------- */
  useEffect(() => {
    if (!loaderDone || typeof window === "undefined") return;

    gsap.registerPlugin(ScrollTrigger);

    // If reduced motion is requested, immediately show final hero state
    if (prefersReducedMotion) {
      if (watermarkRef.current) gsap.set(watermarkRef.current, { opacity: 1, scale: 1.05 });
      if (portraitRef.current) gsap.set(portraitRef.current, { scale: 1.08, y: 24 });
      if (scrollCueRef.current) gsap.set(scrollCueRef.current, { opacity: 0 });
      gsap.set(
        [roleTextRef.current, introTextRef.current, rightHeadRef.current, ctaButtonsRef.current],
        { opacity: 1, y: 0, filter: "blur(0px)" }
      );
      return;
    }

    const stageEl = stageRef.current;
    const wrapperEl = wrapperRef.current;
    if (!stageEl || !wrapperEl) return;

    // Use gsap.context for bulletproof cleanup and scope management
    const ctx = gsap.context(() => {
      const stageRect = stageEl.getBoundingClientRect();
      const stageWidth = stageRect.width || window.innerWidth;
      const stageHeight = stageRect.height || window.innerHeight;
      const isMobile = stageWidth <= 640;
      const pileTargetCount = isMobile ? PILE_COUNT_MOBILE : PILE_COUNT_DESKTOP;

      // 1. Identify all card elements currently inside the viewport horizontally
      const allCards = stageEl.querySelectorAll<HTMLElement>("[data-skill-card='true']");
      const visibleCards: HTMLElement[] = [];

      allCards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        // Visible if within or touching horizontal viewport bounds
        if (rect.right > stageRect.left - 50 && rect.left < stageRect.right + 50) {
          visibleCards.push(card);
        }
      });

      // 2. Precompute deterministic landing spots for the pile (and fadeouts for excess)
      const landingSpots = generateLandingSpots(visibleCards.length, {
        stageWidth,
        stageHeight,
        cardHeight: layoutState.cardHeight,
        pileCount: pileTargetCount,
        maxMoundHeight: 140,
        maxRotation: MAX_ROTATION,
        maxXDrift: MAX_X_DRIFT,
      });

      // Track all marquee tracks to tween their animation playbackRate
      const marqueeTracks = stageEl.querySelectorAll<HTMLElement>(`.${styles.marqueeTrack}`);

      // 3. Create Master Timeline connected to ScrollTrigger
      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapperEl,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          onToggle: (self) => {
            // Apply will-change only when the timeline is active
            if (stageEl) {
              if (self.isActive) {
                stageEl.classList.add(styles.timelineActive);
              } else {
                stageEl.classList.remove(styles.timelineActive);
              }
            }
          },
        },
      });

      // -------------------------------------------------------------
      // 0.00 to 0.10: Marquee slows to stop; hover disabled
      // -------------------------------------------------------------
      const speedProxy = { rate: 1 };
      masterTl.to(
        speedProxy,
        {
          rate: 0,
          duration: 0.10,
          ease: "power1.out",
          onUpdate: () => {
            marqueeTracks.forEach((track) => {
              const anims = track.getAnimations ? track.getAnimations() : [];
              anims.forEach((a) => {
                a.playbackRate = speedProxy.rate;
              });
            });
          },
        },
        0
      );

      // Disable card hover when scrolling begins
      masterTl.set(
        stageEl,
        {
          onComplete: () => stageEl.classList.add(styles.isScrolling),
          onReverseComplete: () => stageEl.classList.remove(styles.isScrolling),
        },
        0.02
      );

      // Scroll cue fades out immediately
      if (scrollCueRef.current) {
        masterTl.to(
          scrollCueRef.current,
          { opacity: 0, y: 15, duration: 0.05, ease: "power1.out" },
          0
        );
      }

      // -------------------------------------------------------------
      // 0.10 to 0.65: THE FALL (FALL_START to FALL_END)
      // Cards drop down to landing spots; top rows first, bottom last
      // -------------------------------------------------------------
      const totalRows = layoutState.rowCount;
      const totalFallSpan = FALL_END - FALL_START;
      const staggerSpan = totalFallSpan * 0.35;
      const dropDuration = totalFallSpan * 0.65;

      visibleCards.forEach((card, idx) => {
        const spot = landingSpots[idx];
        if (!spot) return;

        const cardRect = card.getBoundingClientRect();
        // Compute relative start position inside stage coordinate space
        const initialX = cardRect.left + cardRect.width / 2 - stageRect.left;
        const initialY = cardRect.top + cardRect.height / 2 - stageRect.top;

        const deltaY = spot.targetY - initialY;
        const deltaX = spot.targetX - initialX;
        const targetRot = spot.rotation;

        const rowIndex = parseInt(card.dataset.rowIndex || "0", 10);
        const rowNorm = totalRows > 1 ? rowIndex / (totalRows - 1) : 0;

        // Top row starts at FALL_START, bottom row starts staggered
        const cardStartTime = FALL_START + rowNorm * staggerSpan + (idx % 7) * 0.005;

        // First 85% of fall: power2.in acceleration
        masterTl.to(
          card,
          {
            y: deltaY * 0.95,
            x: deltaX,
            rotation: targetRot * 0.75,
            ease: "power2.in",
            duration: dropDuration * 0.85,
          },
          cardStartTime
        );

        // Last 15% of fall: subtle settling bounce
        masterTl.to(
          card,
          {
            y: deltaY,
            rotation: targetRot,
            ease: "bounce.out",
            duration: dropDuration * 0.15,
          },
          cardStartTime + dropDuration * 0.85
        );

        // Excess cards fade out in the last 20% of their drop
        if (!spot.inPile) {
          masterTl.to(
            card,
            {
              opacity: 0,
              ease: "power1.out",
              duration: dropDuration * 0.20,
            },
            cardStartTime + dropDuration * 0.80
          );
        }
      });

      // -------------------------------------------------------------
      // 0.40 to 0.75: MANAN Watermark scales and becomes solid name
      // -------------------------------------------------------------
      if (watermarkRef.current) {
        masterTl.fromTo(
          watermarkRef.current,
          { opacity: 0.035, scale: 1 },
          { opacity: 1, scale: 1.05, ease: "power1.inOut", duration: 0.35 },
          0.40
        );
      }

      // -------------------------------------------------------------
      // 0.40 to 0.85: Portrait scales and moves down onto pile line
      // -------------------------------------------------------------
      if (portraitRef.current) {
        masterTl.fromTo(
          portraitRef.current,
          { scale: 1, y: 0 },
          { scale: 1.08, y: 24, ease: "power1.inOut", duration: 0.45 },
          0.40
        );
      }

      if (groundShadowRef.current) {
        masterTl.fromTo(
          groundShadowRef.current,
          { opacity: 0.6, scaleX: 1 },
          { opacity: 1, scaleX: 1.25, ease: "power1.inOut", duration: 0.45 },
          0.40
        );
      }

      // -------------------------------------------------------------
      // 0.55 to 0.90: Hero Text Layer Enters (stagger, translateY, blur)
      // -------------------------------------------------------------
      const textElements = [
        roleTextRef.current,
        introTextRef.current,
        rightHeadRef.current,
        ctaButtonsRef.current,
      ].filter(Boolean) as HTMLElement[];

      gsap.set(textElements, { y: 40, opacity: 0, filter: "blur(8px)" });

      textElements.forEach((el, i) => {
        masterTl.to(
          el,
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            ease: "power2.out",
            duration: 0.24,
          },
          0.55 + i * 0.07
        );
      });

      // -------------------------------------------------------------
      // 0.90 to 1.00: Hold state (Pile and hero elements rest idle)
      // -------------------------------------------------------------
    }, wrapperRef);

    return () => {
      ctx.revert();
    };
  }, [loaderDone, layoutState, prefersReducedMotion]);

  return (
    <div
      ref={wrapperRef}
      className={styles.wrapper}
      style={{ height: SCROLL_LENGTH }}
    >
      {/* ============================================================= */}
      {/* Inner Sticky Stage (100vh)                                    */}
      {/* ============================================================= */}
      <section ref={stageRef} className={styles.stage} id="hero">
        {/* 1. Volumetric Dual-Layer Atmospheric Backlight */}
        <div className={styles.glowPrimary} />
        <div className={styles.glowSecondary} />

        {/* 2. Watermark Typography (scales & solidifies into real name) */}
        <div ref={watermarkRef} className={styles.watermark}>
          <span className={styles.watermarkText}>MANAN</span>
        </div>

        {/* 3. Card Field — Exactly layoutState.rowCount rows (no clipping) */}
        <div
          className={styles.cardField}
          style={{
            paddingTop: `${layoutState.stackPaddingY}px`,
            paddingBottom: `${layoutState.stackPaddingY}px`,
            gap: "var(--card-gap, 8px)",
          }}
        >
          {activeRows.map((row) => {
            const isOffset = row.index % 2 === 1;

            // Triple duplicate per half to fill any monitor width
            const half = [...row.skills, ...row.skills, ...row.skills];
            const loopItems = [...half, ...half];

            return (
              <div
                key={`marquee-row-${row.index}`}
                className={styles.marqueeRow}
                style={{
                  paddingLeft: isOffset
                    ? "calc(var(--card-min-w, 220px) / 2 + var(--card-gap, 8px) / 2)"
                    : "0",
                }}
              >
                <div
                  className={`${styles.marqueeTrack} ${
                    row.direction === "left" ? styles.trackLeft : styles.trackRight
                  }`}
                  style={{
                    animationDuration: `${row.speed}s`,
                    animationPlayState: prefersReducedMotion ? "paused" : undefined,
                  }}
                >
                  {loopItems.map((skill, idx) => {
                    const Icon = skill.icon;
                    return (
                      <div
                        key={`r${row.index}-${skill.id}-${idx}`}
                        data-skill-card="true"
                        data-row-index={row.index}
                        className={styles.card}
                        style={
                          {
                            "--skill-color": skill.color,
                            "--skill-glow": `${skill.color}59`,
                          } as React.CSSProperties
                        }
                      >
                        <span
                          className={styles.cardIcon}
                          style={{ color: skill.color }}
                        >
                          <Icon />
                        </span>
                        <span className={styles.cardLabel}>
                          {skill.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* 4. Radial Proximity Dimming behind portrait */}
        <div className={styles.radialDim} />

        {/* 5. Floor shadow under shoes */}
        <div ref={groundShadowRef} className={styles.floorShadow} />

        {/* 6. Central Portrait Cutout (z-30, solid opacity above cards) */}
        <div ref={portraitRef} className={styles.portraitWrapper}>
          <Image
            src={portraitSrc}
            alt="Abdul Manan - Full-Stack Developer & Technical Lead"
            width={1024}
            height={1536}
            priority
            onError={() => {
              if (portraitSrc !== "/hero.png") {
                setPortraitSrc("/hero.png");
              }
            }}
            className="h-full w-auto object-contain select-none pointer-events-none opacity-100"
            style={{ filter: "none" }}
          />
        </div>

        {/* 7. Hero Text Layer (reveals as cards fall to bottom pile) */}
        <div className={styles.heroTextLayer}>
          {/* Left Column: Role & Bio */}
          <div className={styles.heroColLeft}>
            <h1
              ref={roleTextRef}
              className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-white tracking-tight leading-tight"
            >
              Full Stack Developer
            </h1>
            <p
              ref={introTextRef}
              className="text-sm sm:text-base text-zinc-300 mt-3 leading-relaxed font-normal"
            >
              CS student & co-founder of MessPro, building scalable backends and
              clean interfaces for 600+ real users.
            </p>
          </div>

          {/* Right Column: Focus Areas & CTA Buttons */}
          <div className={styles.heroColRight}>
            <h2
              ref={rightHeadRef}
              className="text-xl sm:text-2xl font-medium text-cyan-400 tracking-tight"
            >
              MERN, Cloud and System Design
            </h2>
            <div
              ref={ctaButtonsRef}
              className="mt-4 flex items-center justify-end sm:justify-end gap-3 flex-wrap"
            >
              <a
                href="#projects"
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-sm sm:text-base transition-all shadow-lg shadow-cyan-500/25 active:scale-95"
              >
                View projects
              </a>
              <a
                href="#contact"
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl border border-white/20 hover:border-cyan-400/60 bg-white/[0.04] hover:bg-white/[0.08] backdrop-blur-md text-white font-medium text-sm sm:text-base transition-all active:scale-95"
              >
                Contact me
              </a>
            </div>
          </div>
        </div>

        {/* 8. Vignette Overlay */}
        <div className={styles.vignette} />

        {/* 9. Scroll Cue Indicator */}
        <div ref={scrollCueRef} className={styles.scrollCue}>
          <span>Scroll</span>
          <svg
            className={`w-4 h-4 ${styles.scrollCueArrow}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </section>
    </div>
  );
}
