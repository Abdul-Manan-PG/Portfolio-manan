"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLoader } from "@/components/Providers";
import { useReducedMotion } from "@/hooks/useReducedMotion";

// Register GSAP plugins safely on client side only to prevent SSR errors
if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}

export function Loader() {
  const { loaderDone, setLoaderDone } = useLoader();
  const prefersReducedMotion = useReducedMotion();

  const containerRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const cameraRigRef = useRef<HTMLDivElement>(null);
  const centerEmblemRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const centerBarRef = useRef<HTMLDivElement>(null);
  const barsRef = useRef<(HTMLDivElement | null)[]>([]);

  // Manage .no-scroll class on body while loader is active
  useEffect(() => {
    if (!loaderDone) {
      document.body.classList.add("no-scroll");
    } else {
      document.body.classList.remove("no-scroll");
    }

    return () => {
      document.body.classList.remove("no-scroll");
    };
  }, [loaderDone]);

  useGSAP(
    () => {
      const activeBars = barsRef.current.filter(Boolean);

      // If prefers-reduced-motion is enabled, skip the loader immediately
      if (prefersReducedMotion) {
        setLoaderDone(true);
        if (backdropRef.current) backdropRef.current.style.opacity = "0";
        if (centerEmblemRef.current) centerEmblemRef.current.style.display = "none";
        if (cameraRigRef.current) cameraRigRef.current.style.transform = "scale(0.86)";
        if (containerRef.current) {
          containerRef.current.style.pointerEvents = "none";
          containerRef.current.style.zIndex = "0";
        }
        activeBars.forEach((bar) => {
          if (bar) {
            bar.style.transform = "skewX(-12deg) scale(0.8, 0.65)";
            bar.style.opacity = "0.06";
          }
        });
        return;
      }

      if (loaderDone) {
        if (containerRef.current) {
          containerRef.current.style.pointerEvents = "none";
          containerRef.current.style.zIndex = "0";
        }
        return;
      }

      // Master Timeline ~3.5s total
      const tl = gsap.timeline({
        onComplete: () => {
          setLoaderDone(true);
          if (containerRef.current) {
            containerRef.current.style.pointerEvents = "none";
            containerRef.current.style.zIndex = "0";
          }
        },
      });

      // -------------------------------------------------------------
      // Step 1 (0.0s - 0.9s): Circle with central slash appears & pulses
      // -------------------------------------------------------------
      tl.fromTo(
        circleRef.current,
        { scale: 0.7, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(1.7)" },
        0
      );

      tl.fromTo(
        centerBarRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.3 },
        0
      );

      // Pulse
      tl.to(
        circleRef.current,
        {
          scale: 1.15,
          boxShadow: "0 0 35px rgba(139, 92, 246, 0.85), inset 0 0 20px rgba(139, 92, 246, 0.5)",
          duration: 0.25,
          yoyo: true,
          repeat: 1,
          ease: "sine.inOut",
        },
        0.4
      );

      tl.to(
        centerBarRef.current,
        {
          scaleX: 0.12,
          scaleY: 0.08,
          duration: 0.25,
          yoyo: true,
          repeat: 1,
          ease: "sine.inOut",
        },
        0.4
      );

      // -------------------------------------------------------------
      // Step 2 (0.9s - 1.55s): Circle fades, slash scales into 70vh slanted bar
      // -------------------------------------------------------------
      tl.to(
        circleRef.current,
        {
          opacity: 0,
          scale: 1.35,
          duration: 0.35,
          ease: "power2.in",
        },
        0.9
      );

      tl.to(
        centerBarRef.current,
        {
          scaleX: 1,
          scaleY: 1,
          duration: 0.65,
          ease: "power3.inOut",
        },
        0.9
      );

      // -------------------------------------------------------------
      // Step 3 (1.55s - 2.5s): Bar multiplies into 6 evenly spaced bars (stagger 0.08s, power3.out)
      // -------------------------------------------------------------
      tl.to(
        centerBarRef.current,
        {
          opacity: 0,
          duration: 0.15,
        },
        1.55
      );

      tl.fromTo(
        activeBars,
        {
          scaleY: 0,
          scaleX: 0.7,
          opacity: 0,
        },
        {
          scaleY: 1,
          scaleX: 1,
          opacity: 1,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
        },
        1.55
      );

      // -------------------------------------------------------------
      // Step 4 (2.5s - 3.5s): Camera zoom out, bars scale down, backdrop fades,
      // revealing page with bars remaining as faint low-opacity pattern
      // -------------------------------------------------------------
      tl.to(
        backdropRef.current,
        {
          opacity: 0,
          duration: 0.95,
          ease: "power2.inOut",
        },
        2.5
      );

      tl.to(
        cameraRigRef.current,
        {
          scale: 0.86,
          duration: 1.0,
          ease: "power3.inOut",
        },
        2.5
      );

      tl.to(
        activeBars,
        {
          scaleY: 0.65,
          scaleX: 0.8,
          opacity: 0.06,
          duration: 0.95,
          ease: "power3.inOut",
        },
        2.5
      );

      tl.set(centerEmblemRef.current, { display: "none" });

      return () => {
        tl.kill();
      };
    },
    {
      scope: containerRef,
      dependencies: [loaderDone, prefersReducedMotion],
    }
  );

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 overflow-hidden flex items-center justify-center ${
        loaderDone ? "pointer-events-none z-0" : "pointer-events-auto z-50"
      }`}
    >
      {/* Dark background overlay */}
      <div
        ref={backdropRef}
        className="absolute inset-0 bg-[#07070d]"
      />

      {/* Camera Rig that zooms out */}
      <div
        ref={cameraRigRef}
        className="relative w-full h-full flex items-center justify-center overflow-hidden"
      >
        {/* 6 Evenly spaced slanted vertical bars */}
        <div className="absolute inset-0 flex items-center justify-evenly px-4 md:px-12 pointer-events-none">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              ref={(el) => {
                barsRef.current[i] = el;
              }}
              className="h-[70vh] w-8 sm:w-12 md:w-16 -skew-x-12 rounded-sm origin-center opacity-0"
              style={{ transform: "skewX(-12deg) scaleY(0)" }}
            >
              <div className="w-full h-full bg-gradient-to-b from-accent-purple/60 via-indigo-500/40 to-accent-blue/60 border-x border-accent-purple/50 rounded-sm shadow-[0_0_25px_rgba(139,92,246,0.25)]" />
            </div>
          ))}
        </div>

        {/* Center Emblem Container (Step 1 circle & central slash/bar) */}
        <div
          ref={centerEmblemRef}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          {/* Glowing Purple Circle */}
          <div
            ref={circleRef}
            className="w-20 h-20 rounded-full border-2 border-accent-purple/90 shadow-[0_0_30px_rgba(139,92,246,0.6),inset_0_0_15px_rgba(139,92,246,0.35)] bg-purple-950/20 backdrop-blur-sm flex items-center justify-center"
          />

          {/* Central Diagonal Slash that scales up into the tall slanted bar */}
          <div
            ref={centerBarRef}
            className="h-[70vh] w-8 sm:w-12 md:w-16 -skew-x-12 rounded-sm origin-center flex items-center justify-center absolute"
            style={{ transform: "skewX(-12deg) scale(0.1, 0.06)" }}
          >
            <div className="w-full h-full bg-gradient-to-b from-accent-purple via-indigo-400 to-accent-blue rounded-sm shadow-[0_0_30px_rgba(139,92,246,0.8)] border-x border-accent-purple" />
          </div>
        </div>
      </div>
    </div>
  );
}
