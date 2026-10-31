"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, Variants } from "framer-motion";
import {
  STREAM_1,
  STREAM_2,
  STREAM_3,
  STREAM_4,
  StreamSkill,
} from "@/lib/skills";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useLoader } from "@/components/Providers";

const heroContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.05,
    },
  },
};

const heroItemVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

interface RowConfig {
  id: string;
  skills: StreamSkill[];
  duration: number; // Calmer, ambient duration in seconds
  direction: "left" | "right";
  zIndex: string;
  topClass: string;
}

// 4 Structured horizontal streams positioned from shoulder to knee height
// All rows sit at z-[10] strictly behind the central portrait figure (z-[30])
const STREAM_ROWS: RowConfig[] = [
  {
    id: "row-1",
    skills: STREAM_1,
    duration: 85,
    direction: "left", // Right to Left
    zIndex: "z-[10]",
    topClass: "top-[calc(50%-140px)] sm:top-[calc(50%-185px)]",
  },
  {
    id: "row-2",
    skills: STREAM_2,
    duration: 75,
    direction: "right", // Left to Right
    zIndex: "z-[10]",
    topClass: "top-[calc(50%-45px)] sm:top-[calc(50%-60px)]",
  },
  {
    id: "row-3",
    skills: STREAM_3,
    duration: 95,
    direction: "left", // Right to Left
    zIndex: "z-[10]",
    topClass: "top-[calc(50%+50px)] sm:top-[calc(50%+65px)]",
  },
  {
    id: "row-4",
    skills: STREAM_4,
    duration: 80,
    direction: "right", // Left to Right
    zIndex: "z-[10]",
    topClass: "top-[calc(50%+145px)] sm:top-[calc(50%+190px)]",
  },
];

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
      {/* ----------------------------------------------------------------- */}
      {/* 1. Volumetric Dual-Layer Atmospheric Backlight                   */}
      {/* ----------------------------------------------------------------- */}
      <motion.div
        variants={heroItemVariants}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] sm:w-[850px] sm:h-[850px] rounded-full bg-gradient-to-tr from-cyan-500/20 via-indigo-600/25 to-purple-600/18 blur-[140px] pointer-events-none z-[1]"
      />
      <motion.div
        variants={heroItemVariants}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] sm:w-[480px] sm:h-[480px] rounded-full bg-cyan-400/15 blur-[100px] pointer-events-none z-[2]"
      />

      {/* ----------------------------------------------------------------- */}
      {/* 2. Editorial Typography Behind Cutout (z-5)                      */}
      {/* ----------------------------------------------------------------- */}
      <motion.div
        variants={heroItemVariants}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[5] pointer-events-none select-none text-center w-full px-4"
      >
        <span className="text-7xl sm:text-9xl md:text-[14rem] lg:text-[18rem] font-black tracking-tighter text-white/[0.035] sm:text-white/[0.055] uppercase leading-none block font-sans">
          MANAN
        </span>
      </motion.div>

      {/* ----------------------------------------------------------------- */}
      {/* 3. Soft Dark Elliptical Floor Shadow Under Shoes (z-19)          */}
      {/* ----------------------------------------------------------------- */}
      <motion.div
        variants={heroItemVariants}
        className="absolute bottom-6 sm:bottom-12 left-1/2 -translate-x-1/2 w-64 sm:w-80 md:w-96 h-12 rounded-[100%] scale-y-25 blur-md pointer-events-none z-[19]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.6) 50%, transparent 80%)",
        }}
      />

      {/* ----------------------------------------------------------------- */}
      {/* 4. Central Portrait Cutout (z-30) - 100% Solid Opacity In Front  */}
      {/* ----------------------------------------------------------------- */}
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

      {/* ----------------------------------------------------------------- */}
      {/* 5. 4 Infinite Alternating Marquee Streams (All Behind Cutout z-10)*/}
      {/* ----------------------------------------------------------------- */}
      {STREAM_ROWS.map((row) => {
        // Build 2 identical halves to ensure smooth, infinite seamless 0% <-> 50% loop
        // Each half has 3 repetitions of the skills array to span >4000px without blank spots
        const half = [...row.skills, ...row.skills, ...row.skills];
        const loopItems = [...half, ...half];

        // Alternating directions:
        // Row 1 & 3: Right to Left (0% to -50%)
        // Row 2 & 4: Left to Right (-50% to 0%)
        const xAnimation = prefersReducedMotion
          ? { x: 0 }
          : row.direction === "left"
          ? { x: ["0%", "-50%"] }
          : { x: ["-50%", "0%"] };

        return (
          <motion.div
            key={row.id}
            variants={heroItemVariants}
            className={`absolute left-0 w-full overflow-hidden pointer-events-none ${row.zIndex} ${row.topClass}`}
            style={{
              maskImage:
                "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
            }}
          >
            <motion.div
              className="flex flex-row gap-8 w-max pointer-events-auto"
              animate={xAnimation}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : {
                      x: {
                        repeat: Infinity,
                        repeatType: "loop",
                        duration: row.duration,
                        ease: "linear",
                      },
                    }
              }
            >
              {loopItems.map((skill, idx) => {
                const Icon = skill.icon;
                return (
                  <div
                    key={`${row.id}-${skill.id}-${idx}`}
                    className="shrink-0 cursor-pointer select-none"
                  >
                    {/* Taller, Roomier Frosted Glass Badge with Smooth Soft Hover */}
                    <div
                      className="flex items-center gap-3 px-6 py-3.5 min-h-[52px] w-max shrink-0
                                 rounded-2xl bg-white/[0.04] border border-white/[0.08] backdrop-blur-md
                                 text-zinc-100 font-medium tracking-wide text-sm sm:text-base whitespace-nowrap shadow-md
                                 transition-all duration-300 ease-out
                                 hover:border-cyan-400/50 hover:bg-white/[0.08] hover:shadow-[0_0_20px_rgba(6,182,212,0.25)] hover:scale-[1.04]"
                    >
                      <span
                        className="text-lg sm:text-xl shrink-0 flex items-center justify-center"
                        style={{ color: skill.color }}
                      >
                        <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                      </span>
                      <span className="font-sans">
                        {skill.name}
                      </span>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </motion.div>
        );
      })}
    </motion.section>
  );
}
