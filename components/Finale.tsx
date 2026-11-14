"use client";

import React, { useRef, useEffect, useState } from "react";
import Link from "next/link";

export default function Finale() {
  const signatureRef = useRef<SVGPathElement>(null);
  const [localTime, setLocalTime] = useState<string>("");

  useEffect(() => {
    // Dynamic local time in Pakistan (PKT, UTC+5)
    const updateTime = () => {
      try {
        const now = new Date();
        const timeStr = now.toLocaleTimeString("en-US", {
          timeZone: "Asia/Karachi",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        });
        setLocalTime(`${timeStr} PKT (UTC+5)`);
      } catch (e) {
        setLocalTime("LIVE");
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer className="finale-section" id="contact" aria-label="Terminal Contact & Manifesto">
      <div className="section-container">
        {/* Terminal Header */}
        <div className="finale-terminal-bar font-mono">
          <div className="terminal-meta">
            <span className="terminal-dot red" />
            <span className="terminal-dot yellow" />
            <span className="terminal-dot green" />
            <span className="terminal-title">TERMINAL STATE // CIRCUIT TERMINUS</span>
          </div>
          <div className="terminal-time">{localTime}</div>
        </div>

        {/* The Two-Sentence Manifesto */}
        <div className="finale-manifesto-box">
          <p className="manifesto-headline font-sans">
            "You get the whole cycle from one engineer: architecture, code, deployment, scale. I build systems that survive real users."
          </p>
          <p className="manifesto-sub font-mono">
            — Abdul Manan · Systems Architect &amp; Full-Stack Engineer
          </p>
        </div>

        {/* Dynamic SVG Signature Reveal */}
        <div className="signature-wrap" aria-hidden="true">
          <svg className="signature-svg" viewBox="0 0 380 90" fill="none">
            {/* Signature flourish path */}
            <path
              ref={signatureRef}
              className="sig-path"
              d="M 20 65 Q 45 15, 80 50 T 130 35 Q 170 10, 195 55 T 250 40 Q 290 20, 330 65 T 365 30"
              stroke="var(--signal)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Underline circuit surge */}
            <path
              d="M 15 78 L 365 78"
              stroke="var(--line)"
              strokeWidth="1.5"
            />
            <path
              className="sig-surge"
              d="M 15 78 L 180 78"
              stroke="var(--signal)"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Contact Action Pills */}
        <div className="contact-pills-row font-mono">
          <a
            href="mailto:manan12345ch@gmail.com"
            className="contact-pill primary"
          >
            <span className="pill-dot" />
            <span>Email Directly</span>
          </a>
          <a
            href="https://linkedin.com/in/abdul-manan"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-pill"
          >
            <span>LinkedIn</span>
            <span aria-hidden="true">↗</span>
          </a>
          <a
            href="https://github.com/manan12345ch"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-pill"
          >
            <span>GitHub</span>
            <span aria-hidden="true">↗</span>
          </a>
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-pill"
          >
            <span>Resume (PDF)</span>
            <span aria-hidden="true">↓</span>
          </a>
        </div>

        {/* Footer Credit & Availability Bar */}
        <div className="finale-footer-bar font-mono">
          <div className="footer-status">
            <span className="status-live-beacon" />
            <span>AVAILABLE FOR SUMMER / FALL 2025 ENGINEERING ROLES</span>
          </div>
          <div className="footer-credit">
            <span>ENGINEERED IN NEXT.JS, THREE.JS &amp; GSAP</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
