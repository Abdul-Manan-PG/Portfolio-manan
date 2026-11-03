"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface SocialItem {
  name: string;
  handle: string;
  href: string;
  icon: React.ReactNode;
}

const SOCIAL_LINKS: SocialItem[] = [
  {
    name: "LinkedIn",
    handle: "abdul-manan-pg",
    href: "https://www.linkedin.com/in/abdul-manan-pg/",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0A66C2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    name: "GitHub",
    handle: "Abdul-Manan-PG",
    href: "https://github.com/Abdul-Manan-PG",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--ink, #181717)" }}>
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    handle: "___manannn",
    href: "https://www.instagram.com/___manannn",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <defs>
          <linearGradient id="ig-dock-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f09433" />
            <stop offset="25%" stopColor="#e6683c" />
            <stop offset="50%" stopColor="#dc2743" />
            <stop offset="75%" stopColor="#cc2366" />
            <stop offset="100%" stopColor="#bc1888" />
          </linearGradient>
        </defs>
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" stroke="url(#ig-dock-grad)" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke="url(#ig-dock-grad)" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" stroke="url(#ig-dock-grad)" />
      </svg>
    ),
  },
  {
    name: "Mail",
    handle: "manan12345ch@gmail.com",
    href: "mailto:manan12345ch@gmail.com",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EA4335" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
    ),
  },
  {
    name: "WhatsApp",
    handle: "+92 326 1678545",
    href: "https://wa.me/923261678545",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="#25D366">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.652-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
    ),
  },
];

export default function SocialDock() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const checkViewport = () => setIsDesktop(window.innerWidth >= 1024);
    checkViewport();

    const onScroll = () => {
      // Exactly matches the hero intro reveal threshold (vh * 0.12)
      const threshold = window.innerHeight * 0.12;

      // Hide socials when scrolling down to or viewing the story or skills section
      const storyEl = document.getElementById("story");
      const skillsEl = document.getElementById("skills");
      let isBeforeLowerSections = true;
      if (storyEl) {
        const storyRect = storyEl.getBoundingClientRect();
        if (storyRect.top <= window.innerHeight * 0.75) {
          isBeforeLowerSections = false;
        }
      }
      if (skillsEl) {
        const skillsRect = skillsEl.getBoundingClientRect();
        if (skillsRect.top <= window.innerHeight * 0.75) {
          isBeforeLowerSections = false;
        }
      }

      setIsVisible(window.scrollY > threshold && isBeforeLowerSections);
    };

    onScroll();

    window.addEventListener("resize", checkViewport, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("resize", checkViewport);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (!isDesktop) return null;

  return (
    <div
      style={{
        position: "fixed",
        right: "28px",
        top: "50%",
        transform: "translateY(-50%)",
        zIndex: 999,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: "12px",
        pointerEvents: "none",
      }}
    >
      {SOCIAL_LINKS.map((item, idx) => {
        const isHovered = hoveredIndex === idx;
        const isExternal = item.href.startsWith("http");

        return (
          <motion.div
            key={item.name}
            initial={{ x: 60, opacity: 0, scale: 0.7 }}
            animate={
              isVisible
                ? { x: 0, opacity: 1, scale: 1 }
                : { x: 60, opacity: 0, scale: 0.7 }
            }
            transition={{
              type: "spring",
              stiffness: 380,
              damping: 26,
              delay: isVisible ? idx * 0.09 + 0.05 : (SOCIAL_LINKS.length - 1 - idx) * 0.04,
            }}
            style={{
              pointerEvents: isVisible ? "auto" : "none",
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <a
              href={item.href}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              aria-label={item.name}
              data-cursor="hover"
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              style={{
                display: "flex",
                alignItems: "center",
                height: "44px",
                borderRadius: "9999px",
                textDecoration: "none",
                color: "var(--ink, #18181b)",
                backgroundColor: isHovered
                  ? "rgb(var(--bg-rgb, 220 222 223) / 0.92)"
                  : "rgb(var(--bg-rgb, 220 222 223) / 0.78)",
                border: isHovered
                  ? "1px solid rgb(var(--ink-rgb, 18 20 24) / 0.22)"
                  : "1px solid var(--line, rgba(0, 0, 0, 0.12))",
                boxShadow: isHovered
                  ? "0 4px 16px rgba(0, 0, 0, 0.09)"
                  : "0 2px 10px rgba(0, 0, 0, 0.05)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                cursor: "pointer",
                overflow: "hidden",
                whiteSpace: "nowrap",
                transition:
                  "background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease",
              }}
            >
              {/* Perfectly centered 44x44 icon container */}
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {item.icon}
              </div>

              {/* Smoothly expanding handle text without layout scale distortion */}
              <motion.div
                initial={false}
                animate={{
                  width: isHovered ? "auto" : 0,
                  opacity: isHovered ? 1 : 0,
                }}
                transition={{ type: "spring", stiffness: 350, damping: 26 }}
                style={{
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    paddingRight: "16px",
                    paddingLeft: "2px",
                    fontSize: "13.5px",
                    fontWeight: 500,
                    color: "var(--ink, #18181b)",
                    letterSpacing: "-0.01em",
                    whiteSpace: "nowrap",
                  }}
                >
                  {item.handle}
                </span>
              </motion.div>
            </a>
          </motion.div>
        );
      })}
    </div>
  );
}
