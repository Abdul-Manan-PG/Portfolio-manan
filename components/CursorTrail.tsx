"use client";

import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
}

export default function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Only activate custom cursor on devices that support hover with a fine pointer (desktop mouse/trackpad)
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let dpr = window.devicePixelRatio || 1;
    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      dpr = window.devicePixelRatio || 1;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const TRAIL_COUNT = 24;
    const points: Point[] = [];
    let mouseX = -200;
    let mouseY = -200;
    let isVisible = false;
    let targetScale = 1;
    let currentScale = 1;
    let rafId: number;

    const onPointerMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!isVisible) {
        isVisible = true;
        points.length = 0;
        for (let i = 0; i < TRAIL_COUNT; i++) {
          points.push({ x: mouseX, y: mouseY });
        }
      }

      const target = e.target as HTMLElement | null;
      if (
        target &&
        target.closest(
          "a, button, [role='button'], input, textarea, select, .chip, .shim, .ghost, [tabindex]"
        ) !== null
      ) {
        targetScale = 1.45;
      } else {
        targetScale = 1;
      }
    };

    const onPointerLeave = () => {
      isVisible = false;
    };

    const onPointerEnter = () => {
      isVisible = true;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    document.addEventListener("mouseenter", onPointerEnter);

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      if (isVisible && points.length > 0) {
        // Head smoothly snaps to mouse with tight response
        points[0].x += (mouseX - points[0].x) * 0.85;
        points[0].y += (mouseY - points[0].y) * 0.85;

        // Tail points trail behind like a fluid ribbon
        for (let i = 1; i < points.length; i++) {
          const prev = points[i - 1];
          const curr = points[i];
          const friction = 0.48;
          curr.x += (prev.x - curr.x) * friction;
          curr.y += (prev.y - curr.y) * friction;
        }

        currentScale += (targetScale - currentScale) * 0.18;

        // 1. Draw glowing saffron strip / ribbon trailing behind the shining ball
        if (points.length > 2) {
          ctx.save();
          ctx.lineCap = "round";
          ctx.lineJoin = "round";

          for (let i = 0; i < points.length - 1; i++) {
            const p1 = points[i];
            const p2 = points[i + 1];
            const progress = i / (points.length - 1);
            const alpha = Math.max(0, (1 - progress) * 0.8);
            const lineWidth = Math.max(0.5, (1 - progress) * 3.8 + 0.6);

            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);

            ctx.strokeStyle = `rgba(242, 169, 59, ${alpha})`;
            ctx.lineWidth = lineWidth;
            ctx.shadowColor = "rgba(242, 169, 59, 0.75)";
            ctx.shadowBlur = 8 * (1 - progress);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 2. Draw the little shining saffron ball at the cursor head
        const head = points[0];
        const r = 4.2 * currentScale;

        ctx.save();

        // Soft outer ambient radial bloom
        const bloomR = r * 3.6;
        const bloom = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, bloomR);
        bloom.addColorStop(0, "rgba(242, 169, 59, 0.9)");
        bloom.addColorStop(0.35, "rgba(242, 169, 59, 0.45)");
        bloom.addColorStop(0.7, "rgba(242, 169, 59, 0.12)");
        bloom.addColorStop(1, "rgba(242, 169, 59, 0)");

        ctx.beginPath();
        ctx.arc(head.x, head.y, bloomR, 0, Math.PI * 2);
        ctx.fillStyle = bloom;
        ctx.fill();

        // Saffron glowing core sphere
        ctx.beginPath();
        ctx.arc(head.x, head.y, r, 0, Math.PI * 2);
        ctx.fillStyle = "#F2A93B";
        ctx.shadowColor = "#F2A93B";
        ctx.shadowBlur = 14;
        ctx.fill();

        // Bright sparkling bone highlight at the center
        ctx.beginPath();
        ctx.arc(head.x, head.y, Math.max(1, r * 0.42), 0, Math.PI * 2);
        ctx.fillStyle = "rgba(236, 230, 216, 0.98)";
        ctx.shadowColor = "rgba(236, 230, 216, 0.9)";
        ctx.shadowBlur = 4;
        ctx.fill();

        // Subtle interactive halo when hovering clickable targets
        if (currentScale > 1.08) {
          const haloAlpha = Math.min(1, (currentScale - 1) / 0.45);
          ctx.beginPath();
          ctx.arc(head.x, head.y, r * 2.2, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(242, 169, 59, ${0.65 * haloAlpha})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      document.removeEventListener("mouseenter", onPointerEnter);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="cursor-trail-canvas"
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        pointerEvents: "none",
        width: "100vw",
        height: "100vh",
      }}
    />
  );
}
