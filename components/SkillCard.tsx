"use client";

import React, { forwardRef } from "react";
import { Skill } from "@/lib/skills";

export interface SkillCardProps {
  skill: Skill;
  className?: string;
  isAbsolute?: boolean;
  style?: React.CSSProperties;
}

export const SkillCard = forwardRef<HTMLDivElement, SkillCardProps>(
  ({ skill, className = "", isAbsolute = true, style = {} }, ref) => {
    const IconComponent = skill.icon;

    // Size variants
    const sizeClasses = {
      sm: "px-3 py-1.5 text-xs gap-2",
      md: "px-4 py-2 text-sm gap-2.5",
      lg: "px-5 py-2.5 text-base gap-3 font-medium",
    }[skill.size];

    const iconSizes = {
      sm: "text-base",
      md: "text-lg",
      lg: "text-xl",
    }[skill.size];

    return (
      <div
        ref={ref}
        data-skill-id={skill.id}
        style={{
          ...(isAbsolute
            ? {
                left: `${skill.position.x}%`,
                top: `${skill.position.y}%`,
              }
            : {}),
          transform: `rotate(${skill.rotation}deg)`,
          ...style,
        }}
        className={`
          skill-card group
          ${isAbsolute ? "absolute hidden lg:inline-flex" : "inline-flex"}
          items-center rounded-2xl glass
          text-zinc-100 shadow-[0_8px_30px_rgba(0,0,0,0.4)]
          transition-all duration-300 ease-out
          hover:-translate-y-1.5 hover:scale-[1.04]
          hover:border-accent-purple/50 hover:shadow-[0_0_25px_rgba(139,92,246,0.35)]
          cursor-default select-none pointer-events-auto z-20
          ${sizeClasses}
          ${className}
        `}
      >
        <span
          className={`flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${iconSizes}`}
          style={{ color: skill.accentColor }}
        >
          <IconComponent />
        </span>
        <span className="font-sans tracking-tight text-zinc-100 whitespace-nowrap">
          {skill.name}
        </span>
      </div>
    );
  }
);

SkillCard.displayName = "SkillCard";
