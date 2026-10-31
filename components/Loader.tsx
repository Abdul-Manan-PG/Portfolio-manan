"use client";

import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLoader } from "@/components/Providers";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const TELEMETRY_STAGES = [
  { threshold: 0, text: "INITIALIZING CORE" },
  { threshold: 25, text: "SYNCHRONIZING RUNTIMES" },
  { threshold: 55, text: "CALIBRATING 3D ORBITS" },
  { threshold: 85, text: "STABILIZING SINGULARITY" },
  { threshold: 100, text: "ORBITAL SYSTEM READY" },
];

export function Loader() {
  const { loaderDone, setLoaderDone } = useLoader();
  const prefersReducedMotion = useReducedMotion();

  const [progress, setProgress] = useState(0);
  const [telemetry, setTelemetry] = useState(TELEMETRY_STAGES[0].text);
  const [isBursting, setIsBursting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isExited, setIsExited] = useState(false);

  const animFrameRef = useRef<number | null>(null);

  // Manage body scroll lock
  useEffect(() => {
    if (!loaderDone && !isExited) {
      document.body.classList.add("no-scroll");
    } else {
      document.body.classList.remove("no-scroll");
    }

    return () => {
      document.body.classList.remove("no-scroll");
    };
  }, [loaderDone, isExited]);

  // Main Counter & Telemetry Sequence
  useEffect(() => {
    // If already done or exited, do nothing
    if (loaderDone || isExited) return;

    // Accessibility: Fast-path for reduced motion preference (gentle 300ms fade)
    if (prefersReducedMotion) {
      const timer = setTimeout(() => {
        setProgress(100);
        setTelemetry("SYSTEM READY");
        setIsComplete(true);
        try {
          sessionStorage.setItem("portfolio_loader_shown", "true");
          window.dispatchEvent(new Event("storage"));
        } catch {
          // Ignore
        }
        setLoaderDone(true);
        setTimeout(() => setIsExited(true), 300);
      }, 300);
      return () => clearTimeout(timer);
    }

    const duration = 1800; // ~1.8 seconds total
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);

      // Ease-out curve for smooth deceleration as it nears 100%
      const easedProgress = Math.min(100, Math.floor(100 * (1 - Math.pow(1 - t, 2.4))));

      setProgress(easedProgress);

      // Update telemetry ticker text based on threshold
      const currentStage =
        [...TELEMETRY_STAGES].reverse().find((s) => easedProgress >= s.threshold) ||
        TELEMETRY_STAGES[0];
      setTelemetry(currentStage.text);

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        // Reached 100%: trigger singularity scale-up burst
        setIsBursting(true);

        setTimeout(() => {
          setIsComplete(true);
          try {
            sessionStorage.setItem("portfolio_loader_shown", "true");
            window.dispatchEvent(new Event("storage"));
          } catch {
            // Ignore
          }
          setLoaderDone(true);
          setTimeout(() => setIsExited(true), 600);
        }, 350);
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [loaderDone, isExited, prefersReducedMotion, setLoaderDone]);

  if (loaderDone || isExited) return null;

  return (
    <AnimatePresence>
      {!isComplete && (
        <motion.div
          key="orbital-singularity-loader"
          initial={{ opacity: 1, scale: 1 }}
          exit={{
            opacity: 0,
            scale: 1.05,
            transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07090E] overflow-hidden select-none"
        >
          {/* Subtle cosmic grid backdrop */}
          <div
            className="absolute inset-0 opacity-[0.03] pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />

          {/* ------------------------------------------------------------- */}
          {/* Central Pulsing Radial Glow (Intensifies towards 100%)       */}
          {/* ------------------------------------------------------------- */}
          <motion.div
            animate={{
              scale: isBursting ? [1, 1.4, 1.8] : [1, 1.06, 1],
              opacity: isBursting ? [0.8, 1, 0] : 0.6 + progress * 0.004,
            }}
            transition={{
              scale: isBursting
                ? { duration: 0.45, ease: "easeOut" }
                : { duration: 2, repeat: Infinity, ease: "easeInOut" },
              opacity: isBursting
                ? { duration: 0.45, ease: "easeOut" }
                : { duration: 0.3 },
            }}
            className="absolute w-[280px] h-[280px] sm:w-[420px] sm:h-[420px] rounded-full blur-[90px] pointer-events-none"
            style={{
              background: `radial-gradient(circle, rgba(6, 182, 212, ${
                0.25 + progress * 0.005
              }) 0%, rgba(99, 102, 241, ${0.2 + progress * 0.004}) 45%, transparent 75%)`,
            }}
          />

          {/* Core Singularity dense energy dot */}
          <div
            className="absolute w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_20px_#22d3ee] pointer-events-none transition-all duration-300"
            style={{
              transform: `scale(${1 + (progress / 100) * 1.5})`,
              boxShadow: `0 0 ${15 + (progress / 100) * 30}px #22d3ee`,
            }}
          />

          {/* ------------------------------------------------------------- */}
          {/* Miniature Tilted Spinning Orbital Tracks                      */}
          {/* ------------------------------------------------------------- */}
          {/* Track 1 (Inner, tilted, spinning clockwise) */}
          <div
            className="absolute pointer-events-none flex items-center justify-center"
            style={{
              perspective: "1000px",
            }}
          >
            <div
              className="w-48 h-48 sm:w-60 sm:h-60 rounded-full border border-dashed border-cyan-400/40 animate-spin"
              style={{
                transform: "rotateX(68deg) rotateZ(32deg)",
                animationDuration: "5s",
              }}
            >
              {/* Satellite particle */}
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_12px_#38bdf8]" />
            </div>
          </div>

          {/* Track 2 (Outer, tilted, spinning counter-clockwise) */}
          <div
            className="absolute pointer-events-none flex items-center justify-center"
            style={{
              perspective: "1000px",
            }}
          >
            <div
              className="w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-indigo-500/30 animate-spin"
              style={{
                transform: "rotateX(68deg) rotateZ(-28deg)",
                animationDuration: "8s",
                animationDirection: "reverse",
              }}
            >
              {/* Satellite particle */}
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-indigo-400 shadow-[0_0_15px_#818cf8]" />
            </div>
          </div>

          {/* ------------------------------------------------------------- */}
          {/* Counter, Telemetry Ticker & HUD Data                          */}
          {/* ------------------------------------------------------------- */}
          <div className="relative z-10 flex flex-col items-center justify-center gap-3 text-center px-4">
            {/* Top Micro-label */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-500/30 bg-cyan-950/40 backdrop-blur-md text-[10px] sm:text-xs font-mono uppercase tracking-widest text-cyan-300 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              <span>SINGULARITY BOOT ENGINE</span>
            </div>

            {/* Bold Sleek Counter */}
            <div className="font-mono tracking-widest text-4xl sm:text-6xl font-black text-zinc-100 flex items-baseline justify-center gap-1 drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">
              <span>{progress.toString().padStart(2, "0")}</span>
              <span className="text-xl sm:text-2xl text-cyan-400 font-bold">%</span>
            </div>

            {/* Monospace Telemetry Ticker */}
            <div className="flex items-center justify-center gap-2 min-h-[24px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono text-xs sm:text-sm tracking-[0.22em] text-cyan-300 uppercase font-medium">
                {telemetry}
              </span>
            </div>

            {/* Micro Progress Track */}
            <div className="w-48 sm:w-56 h-[2px] bg-zinc-800/80 rounded-full overflow-hidden mt-1">
              <motion.div
                className="h-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-sky-300"
                style={{ width: `${progress}%` }}
                transition={{ ease: "linear" }}
              />
            </div>
          </div>

          {/* Singularity flash overlay trigger at 100% */}
          {isBursting && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.6, 0] }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="absolute inset-0 bg-cyan-400/20 pointer-events-none z-20"
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
