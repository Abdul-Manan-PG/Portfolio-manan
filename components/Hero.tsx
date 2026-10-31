"use client";

import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import Image from "next/image";
import { useAnimationFrame, motion, Variants } from "framer-motion";
import { SKILL_STREAMS, StreamSkill } from "@/lib/skills";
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

// Row configuration: durations (seconds) and base vertical offsets (px)
const ROW_CONFIGS = [
  { row: 1, duration: 30, baseRowY: -135, speedMult: 1 },
  { row: 2, duration: 22, baseRowY: -25, speedMult: 1 },
  { row: 3, duration: 36, baseRowY: 85, speedMult: 1 },
  { row: 4, duration: 26, baseRowY: 195, speedMult: 1 },
];

interface StreamBadgeInstance {
  instanceId: string;
  skillId: string;
  name: string;
  icon: StreamSkill["icon"];
  color: string;
  rowIndex: number;
  itemIndex: number;
  totalInRow: number;
}

export function Hero() {
  const { loaderDone } = useLoader();
  const prefersReducedMotion = useReducedMotion();

  const [hoveredBadgeId, setHoveredBadgeId] = useState<string | null>(null);
  const [scaleFactor, setScaleFactor] = useState(1);
  const [viewportWidth, setViewportWidth] = useState(1920);
  const [portraitSrc, setPortraitSrc] = useState("/images/hero-portrait.png");

  // Track horizontal translation offsets per row (in pixels)
  const rowOffsetsRef = useRef<number[]>([0, 0, 0, 0]);
  const badgeRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Responsive scale factor calculator
  const calculateScaleFactor = useCallback(() => {
    if (typeof window === "undefined") return 1;
    const width = window.innerWidth;
    if (width < 480) return 0.55;
    if (width < 768) return 0.68;
    if (width < 1024) return 0.80;
    if (width < 1440) return 0.90;
    return 1;
  }, []);

  // Build duplicated stream rows for seamless infinite right-to-left marquee
  const streamInstances: StreamBadgeInstance[] = useMemo(() => {
    const instances: StreamBadgeInstance[] = [];

    SKILL_STREAMS.forEach((streamDef, rowIndex) => {
      const skills = streamDef.skills;
      // Ensure enough duplicates so row span exceeds 5000px
      const targetCount = Math.max(26, Math.ceil(26 / skills.length) * skills.length);
      const repeats = Math.ceil(targetCount / skills.length);
      const totalInRow = repeats * skills.length;

      let itemIndex = 0;
      for (let r = 0; r < repeats; r++) {
        for (let s = 0; s < skills.length; s++) {
          const skill = skills[s];
          instances.push({
            instanceId: `row-${rowIndex + 1}-rep-${r}-skill-${skill.id}`,
            skillId: skill.id,
            name: skill.name,
            icon: skill.icon,
            color: skill.color,
            rowIndex,
            itemIndex,
            totalInRow,
          });
          itemIndex++;
        }
      }
    });

    return instances;
  }, []);

  // Main badge positioning and 3D depth update routine
  const updateBadges = useCallback(
    (sf: number, offsets: number[], vw: number) => {
      const slotWidth = 230 * sf;
      const centerDipWidth = 260 * sf;
      const halfVw = vw / 2;

      streamInstances.forEach((badge) => {
        const el = badgeRefs.current[badge.instanceId];
        if (!el) return;

        const rowIndex = badge.rowIndex;
        const totalInRow = badge.totalInRow;
        const totalRowWidth = totalInRow * slotWidth;

        // Base slot position along row
        const baseSlotX = badge.itemIndex * slotWidth;

        // Continuous right-to-left translation
        // As offset increases, items move from +X to -X
        const currentOffset = offsets[rowIndex] % totalRowWidth;
        let rawX = (baseSlotX - currentOffset) % totalRowWidth;
        if (rawX < 0) rawX += totalRowWidth;

        // Center around viewport center (x = 0)
        let x = rawX - totalRowWidth / 2;
        if (x < -totalRowWidth / 2) x += totalRowWidth;
        if (x > totalRowWidth / 2) x -= totalRowWidth;

        // Cull elements far outside the screen bounds
        if (Math.abs(x) > halfVw + 300) {
          el.style.display = "none";
          return;
        }
        el.style.display = "block";

        // Vertical position based on row configuration
        const baseRowY = ROW_CONFIGS[rowIndex].baseRowY * sf;

        // 3D Depth Curve calculation (Z-axis) based on distance from center
        const absX = Math.abs(x);
        const u = Math.min(1, absX / centerDipWidth);
        // Smooth sine/cosine interpolation: 0 at center, 1 in foreground sides
        const k = 0.5 - 0.5 * Math.cos(Math.PI * u);

        // Parametric depth properties
        // Center/Back path: z-10 (behind z-20 cutout), scale: 0.85, opacity: 0.4, blur: 1px
        // Foreground path: z-30 (in front of z-20), scale: 1.05, opacity: 1.0, blur: 0px
        let zIndex = u < 0.8 ? 10 : 30;
        let scale = 0.85 + 0.20 * k;
        let opacity = 0.4 + 0.60 * k;
        const blur = (1 - k) * 1;
        // Subtle vertical parabolic arc as badges dip behind portrait
        const curvedY = baseRowY + (1 - k) * (6 * sf);

        // Edge fade calculation: smoothly dissolve as badges approach screen boundary
        if (absX > halfVw * 0.75) {
          const edgeProgress = Math.max(0, Math.min(1, (halfVw - absX) / (halfVw * 0.25)));
          opacity *= edgeProgress;
        }

        // Active hover enhancement: uninterrupted continuous motion
        const isHovered = hoveredBadgeId === badge.instanceId;
        if (isHovered) {
          zIndex = 40;
          scale = 1.15;
          opacity = 1.0;
        }

        el.style.transform = `translate3d(${x}px, ${curvedY}px, 0) scale(${scale})`;
        el.style.opacity = `${opacity}`;
        el.style.zIndex = `${zIndex}`;
        el.style.filter = blur > 0 && !isHovered ? `blur(${blur}px)` : "none";
      });
    },
    [hoveredBadgeId, streamInstances]
  );

  // Resize handler
  useEffect(() => {
    const handleResize = () => {
      const sf = calculateScaleFactor();
      const vw = window.innerWidth;
      setScaleFactor(sf);
      setViewportWidth(vw);
      updateBadges(sf, rowOffsetsRef.current, vw);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [calculateScaleFactor, updateBadges]);

  // Initial render / reduced motion static placement
  useEffect(() => {
    updateBadges(scaleFactor, rowOffsetsRef.current, viewportWidth);
  }, [prefersReducedMotion, scaleFactor, viewportWidth, updateBadges]);

  // Continuous Uninterrupted 60/120fps Animation Loop
  useAnimationFrame((time, delta) => {
    if (prefersReducedMotion || !loaderDone) return;

    // Guard against large frame jumps when tab is unfocused
    const safeDelta = Math.min(delta, 64);
    const slotWidth = 230 * scaleFactor;

    ROW_CONFIGS.forEach((config, idx) => {
      const skillsInRow = SKILL_STREAMS[idx].skills.length;
      const singleRepeatWidth = skillsInRow * slotWidth;
      // Row speed: cycles through 1 complete skillset in config.duration seconds
      const speedPxPerMs = singleRepeatWidth / (config.duration * 1000);
      rowOffsetsRef.current[idx] += speedPxPerMs * safeDelta;
    });

    updateBadges(scaleFactor, rowOffsetsRef.current, viewportWidth);
  });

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
      {/* 4. Masked 3D Stream Canvas + Portrait Cutout (Interleaved 3D)    */}
      {/* ----------------------------------------------------------------- */}
      <motion.div
        variants={heroItemVariants}
        className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to right, transparent, black 15%, black 85%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent, black 15%, black 85%, transparent)",
        }}
      >
        {/* Central Cutout Figure (z-20) */}
        <div
          className="relative z-20 flex flex-col items-center justify-end pointer-events-none h-[75vh] sm:h-[84vh] max-h-[850px]"
          style={{
            filter: "drop-shadow(0 0 25px rgba(6, 182, 212, 0.2))",
          }}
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
            className="h-full w-auto object-contain select-none"
          />
        </div>

        {/* 4 Continuous Curved 3D Streams */}
        {streamInstances.map((badge) => {
          const Icon = badge.icon;
          const isHovered = hoveredBadgeId === badge.instanceId;

          return (
            <div
              key={badge.instanceId}
              ref={(el) => {
                badgeRefs.current[badge.instanceId] = el;
              }}
              onMouseEnter={() => setHoveredBadgeId(badge.instanceId)}
              onMouseLeave={() => setHoveredBadgeId(null)}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-pointer select-none transition-shadow duration-200"
            >
              {/* Frosted Glass Finish Badge */}
              <div
                className={`
                  flex items-center gap-2.5 sm:gap-3 px-5 py-2.5 rounded-xl
                  whitespace-nowrap shadow-lg backdrop-blur-md
                  transition-all duration-200
                  ${
                    isHovered
                      ? "bg-zinc-900/90 border border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.5)] scale-115 text-cyan-50"
                      : "bg-zinc-900/70 border border-white/10 text-zinc-200 hover:border-cyan-400/50 shadow-black/40"
                  }
                `}
              >
                <span
                  className="text-base sm:text-lg transition-transform duration-200 flex items-center justify-center"
                  style={{ color: isHovered ? "#38bdf8" : badge.color }}
                >
                  <Icon />
                </span>
                <span className="text-sm sm:text-base font-medium tracking-tight font-sans">
                  {badge.name}
                </span>
              </div>
            </div>
          );
        })}
      </motion.div>
    </motion.section>
  );
}
