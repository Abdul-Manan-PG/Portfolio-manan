"use client";

import React, { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Skill } from "@/lib/skills";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface SkillCardProps {
  skill: Skill;
  className?: string;
  isAbsolute?: boolean;
}

export function SkillCard({ skill, className = "", isAbsolute = true }: SkillCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Size styling variations
  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs gap-1.5",
    md: "px-4 py-2 text-sm gap-2",
    lg: "px-5 py-2.5 text-base gap-2.5 font-medium",
  }[skill.size];

  const iconSizes = {
    sm: "w-3.5 h-3.5",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  }[skill.size];

  // GSAP idle subtle float animation
  useGSAP(
    () => {
      if (prefersReducedMotion || !cardRef.current) return;

      const randomY = 6 + Math.random() * 6;
      const randomDuration = 2.5 + Math.random() * 1.5;
      const randomDelay = Math.random() * 1.5;

      gsap.to(cardRef.current, {
        y: `-=${randomY}`,
        rotation: `+=${Math.random() > 0.5 ? 1.5 : -1.5}`,
        duration: randomDuration,
        delay: randomDelay,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    },
    { scope: cardRef, dependencies: [prefersReducedMotion] }
  );

  return (
    <div
      ref={cardRef}
      style={{
        ...(isAbsolute
          ? {
              left: `${skill.position.x}%`,
              top: `${skill.position.y}%`,
            }
          : {}),
        transform: `rotate(${skill.rotation}deg)`,
      }}
      className={`
        ${isAbsolute ? "absolute hidden lg:inline-flex" : "inline-flex"}
        skill-card items-center rounded-2xl
        border border-white/10 bg-zinc-900/80 backdrop-blur-md
        text-zinc-200 shadow-lg shadow-black/20
        transition-all duration-300 hover:scale-105 hover:border-white/30 hover:bg-zinc-800/90 hover:shadow-cyan-500/10 hover:shadow-xl
        cursor-default select-none pointer-events-auto z-10
        ${sizeClasses}
        ${className}
      `}
    >
      <div
        className="flex items-center justify-center rounded-md p-1"
        style={{ color: skill.accentColor }}
      >
        <svg
          className={iconSizes}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d={skill.icon} />
        </svg>
      </div>
      <span className="tracking-tight text-zinc-100 whitespace-nowrap">{skill.name}</span>
    </div>
  );
}

