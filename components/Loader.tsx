"use client";

import React, { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useLoader } from "@/components/Providers";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function Loader() {
  const { loaderDone, setLoaderDone } = useLoader();
  const prefersReducedMotion = useReducedMotion();
  const loaderRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const [progress, setProgress] = useState(0);

  // Manage .no-scroll class on document.body while loader is active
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
      if (loaderDone) return;

      if (prefersReducedMotion) {
        setLoaderDone(true);
        return;
      }

      const counterObj = { value: 0 };
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.to(loaderRef.current, {
            yPercent: -100,
            duration: 0.8,
            ease: "power3.inOut",
            onComplete: () => {
              setLoaderDone(true);
            },
          });
        },
      });

      tl.to(counterObj, {
        value: 100,
        duration: 1.6,
        ease: "power2.out",
        onUpdate: () => {
          const val = Math.floor(counterObj.value);
          setProgress(val);
        },
      });

      tl.to(
        progressBarRef.current,
        {
          scaleX: 1,
          duration: 1.6,
          ease: "power2.out",
        },
        0
      );
    },
    { scope: loaderRef, dependencies: [prefersReducedMotion, loaderDone] }
  );

  if (loaderDone) return null;

  return (
    <div
      ref={loaderRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background text-foreground"
    >
      <div className="flex flex-col items-center gap-6 max-w-xs w-full px-6">
        <div className="flex items-center justify-between w-full text-xs uppercase tracking-widest text-zinc-400 font-mono">
          <span>Initializing</span>
          <span ref={counterRef} className="text-accent-blue font-semibold">
            {progress}%
          </span>
        </div>

        {/* Progress bar container */}
        <div className="h-[2px] w-full bg-zinc-800/80 rounded-full overflow-hidden">
          <div
            ref={progressBarRef}
            className="h-full w-full bg-gradient-to-r from-accent-purple via-indigo-500 to-accent-blue origin-left scale-x-0"
          />
        </div>

        <p className="text-zinc-500 text-xs tracking-wider">
          Abdul Manan &bull; Portfolio
        </p>
      </div>
    </div>
  );
}
