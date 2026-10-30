"use client";

import React, { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useLoader } from "@/components/Providers";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function Navbar() {
  const { loaderDone } = useLoader();
  const prefersReducedMotion = useReducedMotion();
  const navRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!loaderDone || !navRef.current) return;

      if (prefersReducedMotion) {
        gsap.set(navRef.current, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        navRef.current,
        { y: -30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
          delay: 0.1,
        }
      );
    },
    { scope: navRef, dependencies: [loaderDone, prefersReducedMotion] }
  );

  return (
    <header
      ref={navRef}
      className="fixed top-0 left-0 right-0 z-40 opacity-0 px-6 py-4 transition-all"
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between backdrop-blur-md bg-zinc-950/60 border border-white/10 rounded-full px-6 py-3 shadow-lg shadow-black/20">
        {/* Brand Logo */}
        <a
          href="#"
          className="text-lg font-bold tracking-tight text-white hover:text-sky-400 transition-colors flex items-center gap-2"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block animate-pulse" />
          <span>Abdul Manan</span>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm text-zinc-400">
          <a
            href="#hero"
            className="hover:text-zinc-100 transition-colors"
          >
            Overview
          </a>
          <a
            href="#skills"
            className="hover:text-zinc-100 transition-colors"
          >
            Skills
          </a>
          <a
            href="#projects"
            className="hover:text-zinc-100 transition-colors"
          >
            Projects
          </a>
          <a
            href="#contact"
            className="hover:text-zinc-100 transition-colors"
          >
            Contact
          </a>
        </nav>

        {/* CTA Button */}
        <div className="flex items-center gap-3">
          <a
            href="#contact"
            className="text-xs md:text-sm font-medium px-4 py-2 rounded-full bg-white text-zinc-950 hover:bg-zinc-200 transition-colors shadow-sm"
          >
            Let&apos;s Connect
          </a>
        </div>
      </div>
    </header>
  );
}

