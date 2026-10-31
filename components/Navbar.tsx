"use client";

import React, { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useLoader } from "@/components/Providers";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function Navbar() {
  const { loaderDone } = useLoader();
  const prefersReducedMotion = useReducedMotion();
  const navRef = useRef<HTMLElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Detect scroll past hero section to toggle glass background
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 80) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Fade in navbar once loaderDone is true
  useGSAP(
    () => {
      if (!loaderDone || !navRef.current) return;

      if (prefersReducedMotion) {
        gsap.set(navRef.current, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        navRef.current,
        { y: -20, opacity: 0 },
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
      className={`fixed top-0 left-0 right-0 z-40 opacity-0 transition-all duration-300 ${
        isScrolled
          ? "glass bg-[#07070d]/80 backdrop-blur-md border-b border-white/10 shadow-lg shadow-black/30 py-3.5 px-6"
          : "bg-transparent border-b border-transparent py-5 px-6"
      }`}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Left: Small AM Wordmark */}
        <a
          href="#hero"
          className="flex items-center gap-2 group cursor-pointer focus:outline-none"
          aria-label="Home - Abdul Manan"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center text-white font-bold text-sm tracking-tight shadow-md shadow-accent-purple/30 group-hover:shadow-accent-blue/50 group-hover:scale-105 transition-all duration-300">
            AM
          </div>
          <span className="text-sm font-semibold tracking-tight text-zinc-300 group-hover:text-white transition-colors hidden sm:inline-block">
            Abdul Manan
          </span>
        </a>

        {/* Right: Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
          <a
            href="#hero"
            className="hover:text-zinc-100 transition-colors duration-200"
          >
            Home
          </a>
          <a
            href="#about"
            className="hover:text-zinc-100 transition-colors duration-200"
          >
            About
          </a>
          <a
            href="#projects"
            className="hover:text-zinc-100 transition-colors duration-200"
          >
            Projects
          </a>
          <a
            href="#contact"
            className="hover:text-zinc-100 transition-colors duration-200"
          >
            Contact
          </a>
        </nav>

        {/* Right: Connect CTA Button */}
        <div className="hidden md:flex items-center">
          <a
            href="#contact"
            className="text-xs font-semibold px-4 py-2 rounded-xl glass border border-accent-purple/30 text-white hover:border-accent-blue hover:shadow-[0_0_20px_rgba(56,189,248,0.3)] transition-all duration-300"
          >
            Get In Touch
          </a>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-zinc-400 hover:text-white focus:outline-none"
          aria-label="Toggle navigation menu"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {mobileMenuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden glass mt-3 p-4 flex flex-col gap-3 rounded-2xl bg-[#07070d]/95 border border-white/10 shadow-2xl">
          <a
            href="#hero"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-medium text-zinc-300 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            Home
          </a>
          <a
            href="#about"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-medium text-zinc-300 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            About
          </a>
          <a
            href="#projects"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-medium text-zinc-300 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            Projects
          </a>
          <a
            href="#contact"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-medium text-zinc-300 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            Contact
          </a>
        </div>
      )}
    </header>
  );
}
