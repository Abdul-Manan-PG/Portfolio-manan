"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, Variants } from "framer-motion";
import {
  MARQUEE_ROWS,
  ROW_SPEEDS,
  ROW_DIRECTIONS,
} from "@/lib/skills";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useLoader } from "@/components/Providers";

/* -------------------------------------------------------------------
 * Framer Motion entry variants (fade-in after loader completes)
 * ---------------------------------------------------------------- */
const heroContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

const heroItemVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
  },
};

/* -------------------------------------------------------------------
 * Row count per breakpoint (resolved via CSS, not JS)
 * Desktop: 8  |  Tablet: 7  |  Mobile: 6
 * We render 8 rows and hide overflow via the container's height.
 * ---------------------------------------------------------------- */

export function Hero() {
  const { loaderDone } = useLoader();
  const prefersReducedMotion = useReducedMotion();
  const [portraitSrc, setPortraitSrc] = useState("/images/hero-portrait.png");

  return (
    <motion.section
      id="hero"
      variants={heroContainerVariants}
      initial="hidden"
      animate={loaderDone ? "visible" : "hidden"}
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center bg-[#07090E] select-none"
    >
      {/* ============================================================= */}
      {/* 1. Volumetric Atmospheric Backlight (z-1, z-2)                */}
      {/* ============================================================= */}
      <motion.div
        variants={heroItemVariants}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] sm:w-[850px] sm:h-[850px] rounded-full bg-gradient-to-tr from-cyan-500/20 via-indigo-600/25 to-purple-600/18 blur-[140px] pointer-events-none z-[1]"
      />
      <motion.div
        variants={heroItemVariants}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] sm:w-[480px] sm:h-[480px] rounded-full bg-cyan-400/15 blur-[100px] pointer-events-none z-[2]"
      />

      {/* ============================================================= */}
      {/* 2. Editorial Watermark Typography (z-5)                       */}
      {/* ============================================================= */}
      <motion.div
        variants={heroItemVariants}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[5] pointer-events-none select-none text-center w-full px-4"
      >
        <span className="text-7xl sm:text-9xl md:text-[14rem] lg:text-[18rem] font-black tracking-tighter text-white/[0.035] sm:text-white/[0.055] uppercase leading-none block font-sans">
          MANAN
        </span>
      </motion.div>

      {/* ============================================================= */}
      {/* 3. 8-Row Marquee Skill Card Grid (z-10)                       */}
      {/*    Fills 100vh, edge-to-edge, no outer padding.               */}
      {/*    Uses CSS keyframes for animation so hover can pause via     */}
      {/*    animation-play-state on the row container.                  */}
      {/* ============================================================= */}
      <motion.div
        variants={heroItemVariants}
        className="absolute inset-0 z-[10] flex flex-col justify-center overflow-hidden pointer-events-none"
        style={{
          gap: "var(--card-gap)",
          /* Edge fade masks: cards dissolve at left & right screen edges */
          maskImage:
            "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
        }}
      >
        {MARQUEE_ROWS.map((skills, rowIndex) => {
          const direction = ROW_DIRECTIONS[rowIndex];
          const speed = ROW_SPEEDS[rowIndex];

          // Duplicate 3× per half, then double, to fill any viewport width
          const half = [...skills, ...skills, ...skills];
          const loopItems = [...half, ...half];

          // Brick-pattern offset: shift even rows by half a card width
          const isOffset = rowIndex % 2 === 1;

          return (
            <div
              key={`marquee-row-${rowIndex}`}
              className="marquee-row w-full overflow-hidden pointer-events-auto"
              style={{
                paddingLeft: isOffset
                  ? "calc(var(--card-min-w) / 2 + var(--card-gap) / 2)"
                  : "0",
              }}
            >
              <div
                className="marquee-track flex w-max"
                style={{
                  gap: "var(--card-gap)",
                  willChange: "transform",
                  animation: prefersReducedMotion
                    ? "none"
                    : `${
                        direction === "left"
                          ? "marquee-left"
                          : "marquee-right"
                      } ${speed}s linear infinite`,
                }}
              >
                {loopItems.map((skill, idx) => {
                  const Icon = skill.icon;
                  return (
                    <div
                      key={`r${rowIndex}-${skill.id}-${idx}`}
                      className="shrink-0 select-none cursor-default"
                      style={{
                        /* Card dimensions from CSS vars */
                        height: "var(--card-h)",
                        minWidth: "var(--card-min-w)",
                        padding: `0 var(--card-px)`,
                        borderRadius: "var(--card-radius)",
                        /* Frosted glass fill */
                        background: "rgba(255,255,255,0.04)",
                        backdropFilter: "blur(10px)",
                        WebkitBackdropFilter: "blur(10px)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        /* Layout: icon + label centered */
                        display: "flex",
                        alignItems: "center",
                        gap: "16px",
                        whiteSpace: "nowrap",
                        /* Smooth hover transition */
                        transition:
                          "transform 250ms ease-out, border-color 250ms ease-out, box-shadow 250ms ease-out, background 250ms ease-out",
                        /* CSS custom properties for hover glow */
                        "--skill-color": skill.color,
                      } as React.CSSProperties}
                      onMouseEnter={(e) => {
                        const el = e.currentTarget;
                        el.style.transform = "scale(1.06) translateY(-4px)";
                        el.style.borderColor = skill.color;
                        el.style.boxShadow = `0 0 30px ${skill.color}59`; /* 35% alpha */
                        el.style.background = "rgba(255,255,255,0.09)";
                      }}
                      onMouseLeave={(e) => {
                        const el = e.currentTarget;
                        el.style.transform = "";
                        el.style.borderColor = "";
                        el.style.boxShadow = "";
                        el.style.background = "";
                      }}
                    >
                      {/* Icon — size from CSS var */}
                      <span
                        className="shrink-0 flex items-center justify-center"
                        style={{ color: skill.color }}
                      >
                        <Icon
                          style={{
                            width: "var(--card-icon)",
                            height: "var(--card-icon)",
                          }}
                        />
                      </span>
                      {/* Label */}
                      <span
                        className="font-sans font-medium text-zinc-100 tracking-wide"
                        style={{ fontSize: "var(--card-label)" }}
                      >
                        {skill.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </motion.div>

      {/* ============================================================= */}
      {/* 4. Radial Proximity Dimming — darkens cards near portrait      */}
      {/*    center so the person pops. (z-15)                          */}
      {/* ============================================================= */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] sm:w-[600px] sm:h-[600px] rounded-full pointer-events-none z-[15]"
        style={{
          background:
            "radial-gradient(circle, rgba(7,9,14,0.6) 0%, rgba(7,9,14,0.3) 45%, transparent 70%)",
        }}
      />

      {/* ============================================================= */}
      {/* 5. Soft Elliptical Floor Shadow Under Shoes (z-19)            */}
      {/* ============================================================= */}
      <motion.div
        variants={heroItemVariants}
        className="absolute bottom-6 sm:bottom-12 left-1/2 -translate-x-1/2 w-64 sm:w-80 md:w-96 h-12 rounded-[100%] scale-y-25 blur-md pointer-events-none z-[19]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.6) 50%, transparent 80%)",
        }}
      />

      {/* ============================================================= */}
      {/* 6. Central Portrait Cutout — sits above cards (z-30)          */}
      {/*    100% solid opacity, no filters.                            */}
      {/* ============================================================= */}
      <motion.div
        variants={heroItemVariants}
        className="relative z-[30] flex flex-col items-center justify-end pointer-events-none h-[75vh] sm:h-[84vh] max-h-[850px] opacity-100"
        style={{ filter: "none" }}
      >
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
      </motion.div>

      {/* ============================================================= */}
      {/* 7. Vignette Overlay — dark edges, transparent center (z-35)   */}
      {/* ============================================================= */}
      <div
        className="absolute inset-0 pointer-events-none z-[35]"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(7,9,14,0.45) 100%)",
        }}
      />
    </motion.section>
  );
}
