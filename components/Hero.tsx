"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { useAnimationFrame, motion, Variants } from "framer-motion";
import { ORBITING_SKILLS } from "@/lib/skills";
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

const RING_CONFIG = {
  inner: {
    baseRx: 360,
    baseRy: 120,
    tiltDeg: -18,
    speed: 0.00065, // fastest, clockwise
  },
  mid: {
    baseRx: 580,
    baseRy: 190,
    tiltDeg: 18, // opposite angle, counter-clockwise
    speed: -0.00035,
  },
  outer: {
    baseRx: 820,
    baseRy: 270,
    tiltDeg: -12, // deep space drift, clockwise
    speed: 0.00018,
  },
};

export function Hero() {
  const { loaderDone } = useLoader();
  const prefersReducedMotion = useReducedMotion();

  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);
  const [scaleFactor, setScaleFactor] = useState(1);
  const [portraitSrc, setPortraitSrc] = useState("/images/hero-portrait.png");

  const angleRef = useRef({ inner: 0, mid: 0, outer: 0 });
  const badgeRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Responsive scale factor calculator for expansive widescreen down to mobile
  const calculateScaleFactor = useCallback(() => {
    if (typeof window === "undefined") return 1;
    const width = window.innerWidth;
    if (width < 480) return 0.42;
    if (width < 768) return 0.55;
    if (width < 1024) return 0.72;
    if (width < 1440) return 0.88;
    return 1;
  }, []);

  // Compute 2D position and depth along the tilted ellipses across all 3 rings
  const updateBadges = useCallback(
    (sf: number, angles: { inner: number; mid: number; outer: number }) => {
      ORBITING_SKILLS.forEach((skill) => {
        const el = badgeRefs.current[skill.id];
        if (!el) return;

        const config = RING_CONFIG[skill.ring];
        const alpha = (config.tiltDeg * Math.PI) / 180;
        const cosAlpha = Math.cos(alpha);
        const sinAlpha = Math.sin(alpha);

        const rx = config.baseRx * sf;
        const ry = config.baseRy * sf;

        const currentRotation = angles[skill.ring];
        const theta = skill.initialAngle + currentRotation;

        // 1. Raw coordinates on unrotated ellipse
        const xRaw = rx * Math.cos(theta);
        const yRaw = ry * Math.sin(theta);

        // 2. Rotate coordinates by ring's specific tilt angle
        const x = xRaw * cosAlpha - yRaw * sinAlpha;
        const y = xRaw * sinAlpha + yRaw * cosAlpha;

        // 3. True 3D Depth calculation using sin(theta)
        const sinTheta = Math.sin(theta);
        const isFront = sinTheta >= 0;

        let scale: number;
        let opacity: number;
        let blur: number;
        let zIndex: number;

        if (isFront) {
          // Passing in front of the z-20 cutout
          zIndex = 30;
          scale = 1.05;
          opacity = 1.0;
          blur = 0;
        } else {
          // Passing behind the z-20 cutout
          zIndex = 10;
          scale = 0.75;
          opacity = 0.4;
          blur = 1;
        }

        // Active hover visual enhancement (keeps moving uninterrupted)
        if (hoveredSkillId === skill.id) {
          zIndex = 40;
          scale = 1.15;
          opacity = 1.0;
          blur = 0;
        }

        el.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, 0) scale(${scale})`;
        el.style.opacity = `${opacity}`;
        el.style.zIndex = `${zIndex}`;
        el.style.filter = blur > 0 ? `blur(${blur}px)` : "none";
      });
    },
    [hoveredSkillId]
  );

  // Resize listener for responsive orbital radii
  useEffect(() => {
    const handleResize = () => {
      const sf = calculateScaleFactor();
      setScaleFactor(sf);
      updateBadges(sf, angleRef.current);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [calculateScaleFactor, updateBadges]);

  // Initial render / reduced motion static placement
  useEffect(() => {
    updateBadges(scaleFactor, angleRef.current);
  }, [prefersReducedMotion, scaleFactor, updateBadges]);

  // Continuous Uninterrupted 3D Orbital Engine (Never paused on hover)
  useAnimationFrame((time, delta) => {
    if (prefersReducedMotion || !loaderDone) return;

    // Guard against large frame jumps if tab is throttled
    const safeDelta = Math.min(delta, 64);

    angleRef.current.inner += RING_CONFIG.inner.speed * safeDelta;
    angleRef.current.mid += RING_CONFIG.mid.speed * safeDelta;
    angleRef.current.outer += RING_CONFIG.outer.speed * safeDelta;

    updateBadges(scaleFactor, angleRef.current);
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
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] sm:w-[950px] sm:h-[950px] rounded-full bg-gradient-to-tr from-cyan-500/18 via-indigo-600/22 to-purple-600/15 blur-[150px] pointer-events-none z-[1]"
      />
      <motion.div
        variants={heroItemVariants}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] sm:w-[500px] sm:h-[500px] rounded-full bg-cyan-400/10 blur-[110px] pointer-events-none z-[2]"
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
        className="absolute bottom-6 sm:bottom-12 left-1/2 -translate-x-1/2 w-64 sm:w-80 md:w-96 h-12 rounded-[100%] scale-y-25 blur-md bg-black/80 pointer-events-none z-[19]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.6) 50%, transparent 80%)",
        }}
      />

      {/* ----------------------------------------------------------------- */}
      {/* 4. Central Cutout Figure (z-20)                                  */}
      {/* ----------------------------------------------------------------- */}
      <motion.div
        variants={heroItemVariants}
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
      </motion.div>

      {/* ----------------------------------------------------------------- */}
      {/* 5. True 3D Parametric 40-Skill Tech Cosmos (No Visible Lines)    */}
      {/* ----------------------------------------------------------------- */}
      <motion.div
        variants={heroItemVariants}
        className="absolute inset-0 pointer-events-none flex items-center justify-center"
      >
        {ORBITING_SKILLS.map((skill) => {
          const Icon = skill.icon;
          const isHovered = hoveredSkillId === skill.id;

          return (
            <div
              key={skill.id}
              ref={(el) => {
                badgeRefs.current[skill.id] = el;
              }}
              onMouseEnter={() => setHoveredSkillId(skill.id)}
              onMouseLeave={() => setHoveredSkillId(null)}
              className="absolute left-1/2 top-1/2 pointer-events-auto cursor-pointer select-none transition-shadow duration-200 group"
              style={{
                transform: "translate(-50%, -50%)",
              }}
            >
              {/* Minimal, Sleek Skill Badge Pill */}
              <div
                className={`
                  flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full
                  transition-all duration-200 backdrop-blur-md
                  ${
                    isHovered
                      ? "bg-cyan-950/80 border border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.6)] text-cyan-100"
                      : "bg-white/[0.05] border border-white/15 text-zinc-200 hover:border-cyan-400/50 shadow-md shadow-black/40"
                  }
                `}
              >
                <span
                  className="text-sm sm:text-base transition-transform duration-200"
                  style={{ color: isHovered ? "#38bdf8" : skill.color }}
                >
                  <Icon />
                </span>
                <span className="text-[11px] sm:text-xs font-medium tracking-tight whitespace-nowrap font-sans">
                  {skill.name}
                </span>
              </div>
            </div>
          );
        })}
      </motion.div>
    </motion.section>
  );
}
