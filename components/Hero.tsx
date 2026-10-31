"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  MARQUEE_ROWS,
  ROW_SPEEDS,
  ROW_DIRECTIONS,
} from "@/lib/skills";

export function Hero() {
  const [portraitSrc, setPortraitSrc] = useState("/images/hero-portrait.png");

  return (
    <section
      id="hero"
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center bg-[#07090E] select-none"
    >
      {/* ============================================================= */}
      {/* 1. Volumetric Dual-Layer Atmospheric Backlight (z-1, z-2)     */}
      {/* ============================================================= */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] sm:w-[850px] sm:h-[850px] rounded-full bg-gradient-to-tr from-cyan-500/20 via-indigo-600/25 to-purple-600/18 blur-[140px] pointer-events-none z-[1]"
        aria-hidden="true"
      />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] sm:w-[480px] sm:h-[480px] rounded-full bg-cyan-400/15 blur-[100px] pointer-events-none z-[2]"
        aria-hidden="true"
      />

      {/* ============================================================= */}
      {/* 2. Editorial Watermark Typography: MANAN (z-5)                */}
      {/* ============================================================= */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[5] pointer-events-none select-none text-center w-full px-4"
        aria-hidden="true"
      >
        <span className="text-7xl sm:text-9xl md:text-[14rem] lg:text-[18rem] font-black tracking-tighter text-white/[0.035] sm:text-white/[0.055] uppercase leading-none block font-sans">
          MANAN
        </span>
      </div>

      {/* ============================================================= */}
      {/* 3. 8-Row Crash-Proof Marquee Skill Card Grid (z-10)           */}
      {/*    - Pure CSS hardware-accelerated transforms (translate3d)   */}
      {/*    - Zero JS frame loops or requestAnimationFrame updates     */}
      {/*    - Lightweight tinted glass fills (no heavy backdrop-blur)  */}
      {/* ============================================================= */}
      <div
        className="absolute inset-0 z-[10] flex flex-col justify-center overflow-hidden pointer-events-none"
        style={{
          gap: "var(--card-gap, 8px)",
          maskImage:
            "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
        }}
      >
        {MARQUEE_ROWS.map((skills, rowIndex) => {
          const direction = ROW_DIRECTIONS[rowIndex] || "left";
          const speed = ROW_SPEEDS[rowIndex] || 120;

          // Double duplicate is 44 cards (>10,000px width) — seamless -50% loop without DOM bloat
          const loopItems = [...skills, ...skills];

          // Brick-pattern offset: stagger alternating rows
          const isOffset = rowIndex % 2 === 1;

          return (
            <div
              key={`marquee-row-${rowIndex}`}
              className="marquee-row w-full overflow-hidden pointer-events-auto"
              style={{
                paddingLeft: isOffset
                  ? "calc(var(--card-min-w, 220px) / 2 + var(--card-gap, 8px) / 2)"
                  : "0",
              }}
            >
              <div
                className={`flex w-max shrink-0 ${
                  direction === "left"
                    ? "animate-marquee-left"
                    : "animate-marquee-right"
                }`}
                style={
                  {
                    gap: "var(--card-gap, 8px)",
                    "--speed": `${speed}s`,
                  } as React.CSSProperties
                }
              >
                {loopItems.map((skill, cardIdx) => {
                  const Icon = skill.icon;
                  return (
                    <div
                      key={`r${rowIndex}-${skill.id}-${cardIdx}`}
                      className="shrink-0 flex items-center cursor-default select-none"
                      style={
                        {
                          height: "var(--card-h, 96px)",
                          minWidth: "var(--card-min-w, 220px)",
                          padding: "0 var(--card-px, 32px)",
                          borderRadius: "var(--card-radius, 20px)",
                          gap: "16px",
                          /* Lightweight, crash-proof styling: solid/tinted fill without heavy per-card blur */
                          background: "rgba(18, 20, 29, 0.72)",
                          border: "1px solid rgba(255, 255, 255, 0.08)",
                          whiteSpace: "nowrap",
                          transition:
                            "transform 250ms ease-out, border-color 250ms ease-out, box-shadow 250ms ease-out, background 250ms ease-out",
                          "--skill-color": skill.color,
                        } as React.CSSProperties
                      }
                      onMouseEnter={(e) => {
                        const el = e.currentTarget;
                        el.style.transform = "scale(1.05) translateY(-3px)";
                        el.style.borderColor = skill.color;
                        el.style.boxShadow = `0 0 24px ${skill.color}45`;
                        el.style.background = "rgba(25, 30, 44, 0.9)";
                      }}
                      onMouseLeave={(e) => {
                        const el = e.currentTarget;
                        el.style.transform = "";
                        el.style.borderColor = "rgba(255, 255, 255, 0.08)";
                        el.style.boxShadow = "";
                        el.style.background = "rgba(18, 20, 29, 0.72)";
                      }}
                    >
                      {/* Icon */}
                      <span
                        className="shrink-0 flex items-center justify-center"
                        style={{ color: skill.color }}
                      >
                        <Icon
                          style={{
                            width: "var(--card-icon, 40px)",
                            height: "var(--card-icon, 40px)",
                          }}
                        />
                      </span>

                      {/* Label */}
                      <span
                        className="font-sans font-medium text-zinc-100 tracking-wide"
                        style={{ fontSize: "var(--card-label, 22px)" }}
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
      </div>

      {/* ============================================================= */}
      {/* 4. Radial Proximity Dimming behind portrait (z-15)            */}
      {/* ============================================================= */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] sm:w-[600px] sm:h-[600px] rounded-full pointer-events-none z-[15]"
        style={{
          background:
            "radial-gradient(circle, rgba(7,9,14,0.6) 0%, rgba(7,9,14,0.3) 45%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      {/* ============================================================= */}
      {/* 5. Soft Elliptical Floor Shadow Under Shoes (z-19)            */}
      {/* ============================================================= */}
      <div
        className="absolute bottom-6 sm:bottom-12 left-1/2 -translate-x-1/2 w-64 sm:w-80 md:w-96 h-12 rounded-[100%] scale-y-25 blur-md pointer-events-none z-[19]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.6) 50%, transparent 80%)",
        }}
        aria-hidden="true"
      />

      {/* ============================================================= */}
      {/* 6. Central Portrait Cutout (z-30) — 100% Solid Opacity        */}
      {/* ============================================================= */}
      <div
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
      </div>

      {/* ============================================================= */}
      {/* 7. Vignette Overlay (z-35)                                    */}
      {/* ============================================================= */}
      <div
        className="absolute inset-0 pointer-events-none z-[35]"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(7,9,14,0.45) 100%)",
        }}
        aria-hidden="true"
      />
    </section>
  );
}

// Re-export as SkillsHero for drop-in compatibility
export const SkillsHero = Hero;
