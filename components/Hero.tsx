"use client";

import React, { useState } from "react";
import Image from "next/image";
import SystemsCoreCanvas from "@/components/hero/SystemsCoreCanvas";

interface HeroProps {
  showPhoto?: boolean;
}

export default function Hero({ showPhoto = false }: HeroProps) {
  const [photoError, setPhotoError] = useState(false);

  return (
    <header className="hero-modern-section" id="hero">
      <div className="hero-modern-container">
        {/* Left Column: Author Identity, Positioning & Jump Links */}
        <div className="hero-modern-left">
          {/* Availability Status Badge */}
          <div className="hero-status-pill font-mono">
            <span className="hero-pulse-dot" />
            <span className="hero-status-text">
              AVAILABLE FOR SELECT CONTRACTS &amp; ROLES
            </span>
          </div>

          {/* Profile Identity Row */}
          <div className="hero-identity-row">
            <div className="hero-avatar-wrapper">
              <div className="hero-avatar-badge" title="Abdul Manan — Systems Architect">
                {showPhoto && !photoError ? (
                  <Image
                    src="/manan.webp"
                    alt="Abdul Manan"
                    width={52}
                    height={52}
                    className="hero-avatar-img"
                    priority
                    onError={() => setPhotoError(true)}
                  />
                ) : (
                  <span className="hero-monogram-initials font-mono">AM</span>
                )}
              </div>
              <span className="hero-avatar-pip" title="Active System Status" />
            </div>

            <div className="hero-title-group">
              <h1 className="hero-name">Abdul Manan</h1>
              <p className="hero-role font-mono">
                Systems Architect &amp; Full-Stack Engineer
              </p>
            </div>
          </div>

          {/* One-Sentence Positioning (Cap: ≤ 15 words) */}
          <p className="hero-manifesto">
            Proof over adjectives: shipped systems, real numbers, and playable algorithmic engines.
          </p>

          {/* 3 Jump Links */}
          <div className="hero-jump-links font-mono">
            <a href="#journey" className="hero-jump-btn primary" data-cursor="hover">
              <span>01 // Circuit Journey ↓</span>
            </a>
            <a href="#projects" className="hero-jump-btn secondary" data-cursor="hover">
              <span>02 // Flagship Systems ↗</span>
            </a>
            <a href="#skills" className="hero-jump-btn secondary" data-cursor="hover">
              <span>03 // Core Stack ↗</span>
            </a>
          </div>

          {/* Verified Scale Numbers */}
          <div className="hero-metrics-strip font-mono">
            <div className="hero-metric-item">
              <span className="hero-metric-val">600+</span>
              <span className="hero-metric-lbl">Production Users</span>
            </div>
            <div className="hero-metric-sep" aria-hidden="true" />
            <div className="hero-metric-item">
              <span className="hero-metric-val">2000+</span>
              <span className="hero-metric-lbl">Tested Capacity</span>
            </div>
            <div className="hero-metric-sep" aria-hidden="true" />
            <div className="hero-metric-item">
              <span className="hero-metric-val">17</span>
              <span className="hero-metric-lbl">Systems Shipped</span>
            </div>
          </div>
        </div>

        {/* Right Column: 26-node Systems Core Lattice */}
        <div className="hero-modern-right" aria-hidden="true">
          <div className="hero-canvas-frame">
            <SystemsCoreCanvas />
            <div className="hero-canvas-vignette" />
          </div>
        </div>
      </div>

      {/* Subtle Scroll Cue at bottom */}
      <a href="#journey" className="hero-scroll-cue font-mono" aria-label="Scroll to journey">
        <span className="cue-mouse">
          <span className="cue-dot" />
        </span>
        <span className="cue-text">SCRUB TO TRAVEL CIRCUIT</span>
      </a>
    </header>
  );
}
