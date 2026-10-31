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
  duration: number; // Duration in seconds for full loop
  zIndex: string;
  topClass: string;
}

// 4 Structured horizontal streams positioned from shoulder to knee height
const STREAM_ROWS: RowConfig[] = [
  {
    id: "row-1",
    skills: STREAM_1, // Languages & Low-Level: C++, C#, Python, JavaScript, Assembly, HTML5, CSS3, SQL
    duration: 30,
    zIndex: "z-[10]", // Behind cutout
    topClass: "top-[calc(50%-130px)] sm:top-[calc(50%-180px)]",
  },
  {
    id: "row-2",
    skills: STREAM_2, // Backend & Architecture: .NET, Node.js, Express.js, Crow C++, Flask, MongoDB, SQLite, Azure SQL, REST APIs, WebSockets
    duration: 22,
    zIndex: "z-[30]", // In front of cutout
    topClass: "top-[calc(50%-40px)] sm:top-[calc(50%-60px)]",
  },
  {
    id: "row-3",
    skills: STREAM_3, // Frontend & Design: React, React Native, Next.js, MERN Stack, UI/UX Design, DOM Manipulation, Responsive Design
    duration: 36,
    zIndex: "z-[10]", // Behind cutout
    topClass: "top-[calc(50%+45px)] sm:top-[calc(50%+60px)]",
  },
  {
    id: "row-4",
    skills: STREAM_4, // Cloud & Systems: AWS, Azure, Docker, Git, VPS Hosting, DevOps, Load Balancers, System Design, Multi-threading, DSA
    duration: 26,
    zIndex: "z-[30]", // In front of cutout
    topClass: "top-[calc(50%+130px)] sm:top-[calc(50%+180px)]",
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
      {/* 4. Central Portrait Cutout (z-20) - 100% Solid Opacity           */}
      {/* ----------------------------------------------------------------- */}
      <motion.div
        variants={heroItemVariants}
        className="relative z-[20] flex flex-col items-center justify-end pointer-events-none h-[75vh] sm:h-[84vh] max-h-[850px] opacity-100"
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
      {/* 5. 4 Infinite Marquee Flex Streams (Interleaved Depth & No Collisions) */}
      {/* ----------------------------------------------------------------- */}
      {STREAM_ROWS.map((row) => {
        // Build 2 identical halves to ensure smooth, infinite seamless 0% -> -50% loop
        // Each half has 3 repetitions of the skills array to span >4000px without blank spots
        const half = [...row.skills, ...row.skills, ...row.skills];
        const loopItems = [...half, ...half];

        return (
          <motion.div
            key={row.id}
            variants={heroItemVariants}
            className={`absolute left-0 w-full overflow-hidden pointer-events-none ${row.zIndex} ${row.topClass}`}
            style={{
              maskImage:
                "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
            }}
          >
            <motion.div
              className="flex flex-row gap-6 sm:gap-8 w-max pointer-events-auto"
              animate={prefersReducedMotion ? { x: 0 } : { x: ["0%", "-50%"] }}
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
                    className="group relative shrink-0 cursor-pointer select-none transition-transform duration-200 hover:scale-110 hover:z-40"
                  >
                    {/* Badge Container with Frosted Glass Finish */}
                    <div
                      className="flex items-center gap-2.5 sm:gap-3 px-5 py-2.5 rounded-xl
                                 bg-zinc-900/80 border border-white/10 text-zinc-200
                                 whitespace-nowrap shadow-lg backdrop-blur-md
                                 transition-all duration-200
                                 group-hover:border-cyan-400 group-hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] group-hover:text-cyan-50"
                    >
                      <span
                        className="text-base sm:text-lg transition-transform duration-200 flex items-center justify-center group-hover:text-cyan-400"
                        style={{ color: skill.color }}
                      >
                        <Icon />
                      </span>
                      <span className="text-sm sm:text-base font-medium tracking-tight font-sans">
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
