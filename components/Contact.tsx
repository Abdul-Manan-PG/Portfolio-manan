"use client";

import React, { useState } from "react";
import { FiMail, FiCheck, FiCopy } from "react-icons/fi";
import { HiOutlineEnvelopeOpen } from "react-icons/hi2";

export function Contact() {
  const [copied, setCopied] = useState(false);
  const email = "manan12345ch@gmail.com";

  const handleCopy = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="contact" className="py-28 px-6 relative z-10">
      <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
        {/* Section Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-accent-purple/30 bg-accent-purple/10 text-accent-purple text-xs font-mono mb-4 uppercase tracking-wider">
          <HiOutlineEnvelopeOpen className="text-sm" />
          <span>Contact</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground font-sans mb-6">
          Let&apos;s Build Something Together
        </h2>

        <p className="text-base sm:text-lg text-zinc-300 max-w-xl mb-12 font-light leading-relaxed">
          Whether you want to discuss system architecture, new technical projects, or
          collaborative engineering opportunities, my inbox is always open.
        </p>

        {/* Contact Glass Card */}
        <div className="glass p-8 sm:p-12 w-full max-w-2xl rounded-2xl flex flex-col items-center relative overflow-hidden">
          {/* Ambient center blur */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-accent-blue/15 rounded-full blur-[80px] pointer-events-none" />

          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-purple/20 to-accent-blue/20 border border-accent-purple/40 flex items-center justify-center text-accent-blue text-2xl mb-6 shadow-lg shadow-accent-purple/20">
            <FiMail />
          </div>

          <p className="text-xs uppercase tracking-widest text-zinc-400 font-mono mb-2">
            Direct Email
          </p>

          <a
            href={`mailto:${email}`}
            className="text-xl sm:text-2xl font-bold text-white hover:text-accent-blue transition-colors mb-8 glow-text tracking-tight break-all"
          >
            {email}
          </a>

          <div className="flex flex-wrap items-center justify-center gap-4 w-full">
            {/* Primary Mailto Button */}
            <a
              href={`mailto:${email}`}
              className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-accent-purple to-accent-blue text-white font-medium text-sm flex items-center gap-2.5 shadow-lg shadow-accent-purple/30 hover:shadow-accent-blue/40 hover:scale-105 active:scale-95 transition-all duration-300"
            >
              <FiMail className="text-base" />
              <span>Send an Email</span>
            </a>

            {/* Quick Copy Button */}
            <button
              onClick={handleCopy}
              className="px-5 py-3.5 rounded-xl glass border border-white/10 hover:border-white/20 text-zinc-300 hover:text-white text-sm font-medium flex items-center gap-2 transition-all duration-300 active:scale-95"
              aria-label="Copy email address"
            >
              {copied ? (
                <>
                  <FiCheck className="text-emerald-400 text-base" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <FiCopy className="text-base" />
                  <span>Copy Address</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

