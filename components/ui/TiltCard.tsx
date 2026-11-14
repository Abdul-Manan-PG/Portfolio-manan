"use client";

import React, { useRef, useEffect } from "react";

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  maxTilt?: number; // max tilt degrees (e.g. 5)
  glare?: boolean;
  className?: string;
}

export default function TiltCard({
  children,
  maxTilt = 4.5,
  glare = true,
  className = "",
  style,
  ...props
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    // Disable on touch devices or reduced motion
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isCoarse || prefersReducedMotion) return;

    let rafId: number | null = null;
    let targetRotateX = 0;
    let targetRotateY = 0;
    let currentRotateX = 0;
    let currentRotateY = 0;
    let glareX = 50;
    let glareY = 50;
    let glareOpacity = 0;
    let isHovering = false;

    const onPointerMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Normalized coords (-1 to 1)
      const nx = (x / rect.width) * 2 - 1;
      const ny = (y / rect.height) * 2 - 1;

      targetRotateX = -ny * maxTilt;
      targetRotateY = nx * maxTilt;

      glareX = (x / rect.width) * 100;
      glareY = (y / rect.height) * 100;
      glareOpacity = 0.16;

      if (!isHovering) {
        isHovering = true;
        loop();
      }
    };

    const onPointerEnter = () => {
      isHovering = true;
      card.style.transition = "transform 0.15s ease-out";
      setTimeout(() => {
        if (card) card.style.transition = "none";
      }, 150);
      loop();
    };

    const onPointerLeave = () => {
      isHovering = false;
      targetRotateX = 0;
      targetRotateY = 0;
      glareOpacity = 0;
      card.style.transition = "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)";
      card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      if (glareRef.current) {
        glareRef.current.style.transition = "opacity 0.5s ease-out";
        glareRef.current.style.opacity = "0";
      }
    };

    const loop = () => {
      if (!isHovering && Math.abs(currentRotateX) < 0.05 && Math.abs(currentRotateY) < 0.05) {
        card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
        return;
      }

      currentRotateX += (targetRotateX - currentRotateX) * 0.14;
      currentRotateY += (targetRotateY - currentRotateY) * 0.14;

      card.style.transform = `perspective(1000px) rotateX(${currentRotateX.toFixed(2)}deg) rotateY(${currentRotateY.toFixed(2)}deg) scale3d(1.008, 1.008, 1)`;

      if (glareRef.current) {
        glareRef.current.style.background = `radial-gradient(circle 320px at ${glareX}% ${glareY}%, rgb(var(--signal-rgb) / ${glareOpacity}), transparent 80%)`;
        glareRef.current.style.opacity = isHovering ? "1" : "0";
      }

      rafId = requestAnimationFrame(loop);
    };

    card.addEventListener("pointermove", onPointerMove, { passive: true });
    card.addEventListener("pointerenter", onPointerEnter);
    card.addEventListener("pointerleave", onPointerLeave);

    return () => {
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerenter", onPointerEnter);
      card.removeEventListener("pointerleave", onPointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [maxTilt, glare]);

  return (
    <div
      ref={cardRef}
      className={`tilt-card-root ${className}`}
      style={{
        position: "relative",
        transformStyle: "preserve-3d",
        willChange: "transform",
        ...style,
      }}
      {...props}
    >
      {glare && (
        <div
          ref={glareRef}
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            pointerEvents: "none",
            zIndex: 10,
            opacity: 0,
            mixBlendMode: "overlay",
          }}
        />
      )}
      {children}
    </div>
  );
}
