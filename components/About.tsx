"use client";

import React from "react";
import { HiOutlineAcademicCap, HiOutlineCpuChip, HiOutlineSparkles } from "react-icons/hi2";

export function About() {
  return (
    <section id="about" className="py-28 px-6 relative z-10">
      <div className="max-w-5xl mx-auto flex flex-col items-center">
        {/* Section Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-accent-purple/30 bg-accent-purple/10 text-accent-purple text-xs font-mono mb-4 uppercase tracking-wider">
          <HiOutlineSparkles className="text-sm" />
          <span>About Me</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground text-center font-sans mb-12">
          Engineering Scalable Architecture &amp; Intuitive Interfaces
        </h2>

        {/* Main Glass Card */}
        <div className="glass p-8 sm:p-12 w-full relative overflow-hidden rounded-2xl">
          {/* Subtle background glow inside card */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-accent-purple/10 rounded-full blur-[90px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent-blue/10 rounded-full blur-[90px] pointer-events-none" />

          <p className="text-xl sm:text-2xl text-zinc-200 font-light leading-relaxed mb-10">
            CS student at UET Kala Shah Kaku Campus. I focus on backend architecture and UI/UX,
            with a strong base in data structures, algorithms and system design.
          </p>

          {/* Three Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-white/10">
            <div className="flex flex-col gap-2">
              <div className="w-10 h-10 rounded-xl bg-accent-purple/10 border border-accent-purple/30 flex items-center justify-center text-accent-purple mb-1">
                <HiOutlineAcademicCap className="text-xl" />
              </div>
              <h3 className="text-base font-semibold text-white">Education</h3>
              <p className="text-sm text-zinc-400">
                UET Kala Shah Kaku Campus &bull; Computer Science
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <div className="w-10 h-10 rounded-xl bg-accent-blue/10 border border-accent-blue/30 flex items-center justify-center text-accent-blue mb-1">
                <HiOutlineCpuChip className="text-xl" />
              </div>
              <h3 className="text-base font-semibold text-white">Backend &amp; Systems</h3>
              <p className="text-sm text-zinc-400">
                Robust APIs, concurrent processing, memory optimization, and distributed databases.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-1">
                <HiOutlineSparkles className="text-xl" />
              </div>
              <h3 className="text-base font-semibold text-white">UI/UX &amp; Motion</h3>
              <p className="text-sm text-zinc-400">
                Clean interactive interfaces, responsive design systems, and fluid micro-animations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

