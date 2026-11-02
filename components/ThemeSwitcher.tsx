"use client";

import React, { useEffect, useRef, useState } from "react";
import { THEMES, ThemeId } from "@/lib/themes";

export default function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<ThemeId>("rams");
  const [focusedIndex, setFocusedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([]);

  // Synchronize initial theme from data-theme attribute
  useEffect(() => {
    const active = (document.documentElement.getAttribute("data-theme") as ThemeId) || "rams";
    if (THEMES.some((t) => t.id === active)) {
      setCurrentTheme(active);
    }

    // Observer to stay in sync if changed elsewhere or by script
    const obs = new MutationObserver(() => {
      const t = (document.documentElement.getAttribute("data-theme") as ThemeId) || "rams";
      if (THEMES.some((theme) => theme.id === t)) {
        setCurrentTheme(t);
      }
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [open]);

  // Focus active item when opening
  useEffect(() => {
    if (open) {
      const idx = THEMES.findIndex((t) => t.id === currentTheme);
      const targetIdx = idx >= 0 ? idx : 0;
      setFocusedIndex(targetIdx);
      setTimeout(() => {
        itemsRef.current[targetIdx]?.focus();
      }, 30);
    }
  }, [open, currentTheme]);

  const applyTheme = (themeId: ThemeId) => {
    const apply = () => {
      document.documentElement.setAttribute("data-theme", themeId);
      setCurrentTheme(themeId);
      try {
        localStorage.setItem("am-theme", themeId);
      } catch (err) {}
      const target = THEMES.find((t) => t.id === themeId);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta && target) {
        meta.setAttribute("content", target.metaColor);
      }
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Circular reveal view transition centered on the switcher button
    if (typeof (document as any).startViewTransition === "function" && !reduce) {
      const rect = buttonRef.current?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const y = rect ? rect.top + rect.height / 2 : 40;

      const vt = (document as any).startViewTransition(() => {
        apply();
      });

      if (vt?.ready) {
        vt.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(150vmax at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 650,
                easing: "cubic-bezier(.16, 1, .3, 1)",
                pseudoElement: "::view-transition-new(root)",
              }
            );
          })
          .catch(() => {});
      }
    } else {
      apply();
    }

    setOpen(false);
    buttonRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
      return;
    }

    if (e.key === "Tab") {
      setOpen(false);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = (focusedIndex + 1) % THEMES.length;
      setFocusedIndex(next);
      itemsRef.current[next]?.focus();
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (focusedIndex - 1 + THEMES.length) % THEMES.length;
      setFocusedIndex(prev);
      itemsRef.current[prev]?.focus();
      return;
    }

    if (e.key === "Home") {
      e.preventDefault();
      setFocusedIndex(0);
      itemsRef.current[0]?.focus();
      return;
    }

    if (e.key === "End") {
      e.preventDefault();
      setFocusedIndex(THEMES.length - 1);
      itemsRef.current[THEMES.length - 1]?.focus();
      return;
    }
  };

  return (
    <div className="theme-switcher" ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        className="theme-switcher-btn"
        aria-label="Change color theme"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        data-cursor="hover"
      >
        <span className="theme-swatch-face" aria-hidden="true" />
      </button>

      {open && (
        <div
          className="theme-popover"
          role="menu"
          aria-label="Color themes"
          onKeyDown={handleKeyDown}
        >
          {THEMES.map((theme, idx) => {
            const isSelected = theme.id === currentTheme;
            return (
              <button
                key={theme.id}
                ref={(el) => {
                  itemsRef.current[idx] = el;
                }}
                role="menuitemradio"
                aria-checked={isSelected}
                tabIndex={focusedIndex === idx ? 0 : -1}
                className={`theme-row${isSelected ? " active" : ""}`}
                onClick={() => applyTheme(theme.id)}
                data-cursor="hover"
              >
                <div className="theme-dots" aria-hidden="true">
                  {theme.swatch.map((color, sIdx) => (
                    <span key={sIdx} style={{ backgroundColor: color }} />
                  ))}
                </div>
                <div className="theme-meta">
                  <span className="theme-name">{theme.name}</span>
                  <span className="theme-vibe">{theme.vibe}</span>
                </div>
                {isSelected && (
                  <span className="theme-check" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path
                        d="M2.5 7.5L5.5 10.5L11.5 3.5"
                        stroke="var(--signal)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

