"use client";

import React, { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { skills } from "@/lib/skills";
import { SkillCard } from "@/components/SkillCard";
import { useLoader } from "@/components/Providers";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function Hero() {
  const { loaderDone } = useLoader();
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!loaderDone || !heroRef.current) return;

      if (prefersReducedMotion) {
        gsap.set(heroRef.current.querySelectorAll(".hero-animate, .skill-card"), {
          opacity: 1,
          y: 0,
        });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // Stagger in badge, headline, subtitle, buttons
      tl.fromTo(
        heroRef.current.querySelectorAll(".hero-animate"),
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.12,
          delay: 0.1,
        }
      );

      // Stagger in skill cards
      tl.fromTo(
        heroRef.current.querySelectorAll(".skill-card"),
        { scale: 0.7, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: "back.out(1.5)",
        },
        "-=0.5"
      );
    },
    { scope: heroRef, dependencies: [loaderDone, prefersReducedMotion] }
  );

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-16 px-6 overflow-hidden"
    >
      {/* Background ambient radial gradients */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-500/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-2/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Floating skill cards arena for desktop */}
      <div className="absolute inset-0 pointer-events-none hidden lg:block max-w-7xl mx-auto">
        {skills.map((skill) => (
          <SkillCard key={skill.id} skill={skill} isAbsolute={true} />
        ))}
      </div>

      {/* Central hero content */}
      <div className="relative z-20 max-w-3xl mx-auto text-center flex flex-col items-center">
        {/* Availability pill */}
        <div className="hero-animate opacity-0 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-sky-500/20 bg-sky-500/5 text-sky-400 text-xs font-mono mb-6">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>Available for New Projects</span>
        </div>

        {/* Main headline */}
        <h1 className="hero-animate opacity-0 text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white leading-[1.1] mb-6">
          Building Digital <br />
          <span className="bg-gradient-to-r from-sky-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent">
            Experiences with Precision.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="hero-animate opacity-0 text-base sm:text-lg md:text-xl text-zinc-400 max-w-xl mb-10 leading-relaxed font-light">
          Software engineer crafting interactive web apps, performant distributed systems,
          and motion-driven digital products with Next.js, React, and GSAP.
        </p>

        {/* Call to actions */}
        <div className="hero-animate opacity-0 flex flex-wrap items-center justify-center gap-4 mb-14">
          <a
            href="#projects"
            className="px-6 py-3 rounded-full bg-white text-zinc-950 font-medium text-sm hover:bg-zinc-200 transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
          >
            Explore Projects
          </a>
          <a
            href="#contact"
            className="px-6 py-3 rounded-full border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white font-medium text-sm transition-all hover:bg-zinc-900"
          >
            Get In Touch
          </a>
        </div>

        {/* Mobile/Tablet Skills Ribbon (displayed cleanly on smaller screens) */}
        <div className="lg:hidden w-full pt-4">
          <p className="text-xs font-mono uppercase tracking-widest text-zinc-500 mb-4">
            Core Technologies
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {skills.map((skill) => (
              <SkillCard
                key={skill.id}
                skill={skill}
                isAbsolute={false}
                className="opacity-0 hero-animate"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

