"use client";

import React from "react";
import { FaLinkedin } from "react-icons/fa";
import { FiMail } from "react-icons/fi";

export function Footer() {
  return (
    <footer className="w-full border-t border-white/10 bg-[#07070d]/80 backdrop-blur-md py-10 px-6 relative z-10">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Left: Branding & Copyright */}
        <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center text-white font-bold text-xs shadow-md">
            AM
          </div>
          <p className="text-sm text-zinc-400">
            &copy; 2026 Abdul Manan. Built with Next.js, Tailwind CSS &amp; GSAP.
          </p>
        </div>

        {/* Right: Social & Contact Links */}
        <div className="flex items-center gap-4">
          <a
            href="https://linkedin.com/in/abdul-manan-pg"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile"
            className="w-10 h-10 rounded-xl glass flex items-center justify-center text-zinc-300 hover:text-white hover:border-accent-blue/50 hover:shadow-[0_0_15px_rgba(56,189,248,0.3)] hover:scale-110 transition-all duration-300"
          >
            <FaLinkedin className="text-lg" />
          </a>
          <a
            href="mailto:manan12345ch@gmail.com"
            aria-label="Send email"
            className="w-10 h-10 rounded-xl glass flex items-center justify-center text-zinc-300 hover:text-white hover:border-accent-purple/50 hover:shadow-[0_0_15px_rgba(139,92,246,0.3)] hover:scale-110 transition-all duration-300"
          >
            <FiMail className="text-lg" />
          </a>
        </div>
      </div>
    </footer>
  );
}
