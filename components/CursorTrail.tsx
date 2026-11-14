"use client";

import { useEffect, useRef } from "react";

/**
 * Tunable parameters for the cursor spark and trail.
 * Colors are resolved at runtime from CSS variables (--ink, --signal).
 */
interface CursorConfig {
  trailLifetimeMs: number;
  maxPoints: number;
  coreRadius: number; // 2.5px radius = 5px diameter core
  haloRadius: number; // 14px radius = 28px diameter soft halo
  hoverScale: number; // 2.2x over interactive elements
  downScale: number; // 0.7x squeeze on pointer down
  fadeDurationMs: number; // 200ms fade in/out
  pulsePeriodMs: number; // 1.6s breathing cycle (scale 1.0 to 1.15)
}

const CONFIG: CursorConfig = {
  trailLifetimeMs: 700,
  maxPoints: 60,
  coreRadius: 2.5,
  haloRadius: 14,
  hoverScale: 2.2,
  downScale: 0.7,
  fadeDurationMs: 200,
  pulsePeriodMs: 1600,
};

interface RGB {
  r: number;
  g: number;
  b: number;
}

function parseRgb(colorStr: string, fallback: RGB): RGB {
  const trimmed = colorStr.trim();
  if (trimmed.startsWith("#")) {
    const hex = trimmed.slice(1);
    if (hex.length === 3) {
      return {
        r: parseInt(hex[0] + hex[0], 16),
        g: parseInt(hex[1] + hex[1], 16),
        b: parseInt(hex[2] + hex[2], 16),
      };
    }
    if (hex.length >= 6) {
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
      };
    }
  }
  const match = trimmed.match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/);
  if (match) {
    return {
      r: parseInt(match[1], 10),
      g: parseInt(match[2], 10),
      b: parseInt(match[3], 10),
    };
  }
  return fallback;
}

interface TrailPoint {
  x: number;
  y: number;
  t: number;
  speedFactor: number;
}



export default function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // 1. Coarse pointers and touch screens: render nothing, add no listeners, leave native behavior alone.
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const hasFineHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (isCoarse || !hasFineHover) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    // Add has-trail class only when canvas is mounted on fine pointer
    document.documentElement.classList.add("has-trail");

    // Read colors from CSS variables (--signal, --ink)
    let saffronRgb = { r: 242, g: 169, b: 59 };
    let boneRgb = { r: 236, g: 230, b: 216 };
    let isLightMode = false;

    const readThemeColors = () => {
      const computed = getComputedStyle(document.documentElement);
      const signalRgbStr = computed.getPropertyValue("--signal-rgb").trim();
      const inkRgbStr = computed.getPropertyValue("--ink-rgb").trim();

      if (signalRgbStr) {
        const parts = signalRgbStr.split(/\s+/).map((n) => parseInt(n, 10));
        if (parts.length >= 3 && !isNaN(parts[0])) {
          saffronRgb = { r: parts[0], g: parts[1], b: parts[2] };
        }
      } else {
        saffronRgb = parseRgb(computed.getPropertyValue("--signal"), { r: 242, g: 169, b: 59 });
      }

      if (inkRgbStr) {
        const parts = inkRgbStr.split(/\s+/).map((n) => parseInt(n, 10));
        if (parts.length >= 3 && !isNaN(parts[0])) {
          boneRgb = { r: parts[0], g: parts[1], b: parts[2] };
        }
      } else {
        boneRgb = parseRgb(computed.getPropertyValue("--ink"), { r: 236, g: 230, b: 216 });
      }

      isLightMode = computed.getPropertyValue("color-scheme").trim() === "light";
    };

    readThemeColors();

    const themeObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "attributes" && m.attributeName === "data-theme") {
          readThemeColors();
          startLoop();
          break;
        }
      }
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const saffron = (a: number) => `rgba(${saffronRgb.r}, ${saffronRgb.g}, ${saffronRgb.b}, ${Math.max(0, Math.min(1, a))})`;
    const bone = (a: number) => `rgba(${boneRgb.r}, ${boneRgb.g}, ${boneRgb.b}, ${Math.max(0, Math.min(1, a))})`;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Display DPI capped at 2
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", resize);

    // Fixed-size pre-allocated ring buffer for trail points (zero per-frame allocation)
    const points: TrailPoint[] = Array.from({ length: CONFIG.maxPoints }, () => ({
      x: 0,
      y: 0,
      t: 0,
      speedFactor: 1,
    }));
    let pointHead = 0;
    let totalPointsRecorded = 0;

    // Pre-allocated spine and ribbon buffers (zero per-frame allocations)
    const spinePoints: TrailPoint[] = Array.from({ length: CONFIG.maxPoints + 2 }, () => ({
      x: 0,
      y: 0,
      t: 0,
      speedFactor: 1,
    }));
    const ribbonNormals = Array.from({ length: CONFIG.maxPoints + 2 }, () => ({ nx: 0, ny: 0 }));
    const ribbonLeft = Array.from({ length: CONFIG.maxPoints + 2 }, () => ({ x: 0, y: 0 }));
    const ribbonRight = Array.from({ length: CONFIG.maxPoints + 2 }, () => ({ x: 0, y: 0 }));

    // Pointer state
    let rawX = -200;
    let rawY = -200;
    let lastX = -200;
    let lastY = -200;
    let lastMoveTime = performance.now();
    let smoothedSpeed = 0;

    let isInsideWindow = false;
    let isOverTextField = false;
    let isInteractive = false;
    let isPointerDown = false;
    let targetLabel = "";
    let currentLabel = "";
    let labelProgress = 0;

    // Eased animation values
    let currentOpacity = 0;
    let currentScale = 1;
    let currentHoverRing = 0; // 0 to 1 for hover ring opacity
    let lastActiveTime = performance.now();

    let rafId: number | null = null;
    let isLoopRunning = false;

    function startLoop() {
      if (!isLoopRunning && !document.hidden) {
        isLoopRunning = true;
        rafId = requestAnimationFrame(loop);
      }
    }

    function stopLoop() {
      if (isLoopRunning) {
        isLoopRunning = false;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    }



    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      lastActiveTime = now;
      rawX = e.clientX;
      rawY = e.clientY;

      if (!isInsideWindow) {
        isInsideWindow = true;
        currentOpacity = 1;
        lastX = rawX;
        lastY = rawY;
        lastMoveTime = now;
      }

      // Check speed
      const dt = Math.max(1, now - lastMoveTime);
      const dist = Math.hypot(rawX - lastX, rawY - lastY);
      const instantSpeed = dist / dt; // px per ms
      smoothedSpeed = smoothedSpeed * 0.65 + instantSpeed * 0.35;
      lastX = rawX;
      lastY = rawY;
      lastMoveTime = now;

      // Gentle speed factor: quiet at rest (0.8), thick and bright on fast flicks (up to 1.7)
      const speedFactor = Math.min(1.7, Math.max(0.8, 0.8 + smoothedSpeed * 0.75));

      // Inspect target element safely (handles Element, Window, Document, or elementFromPoint)
      const el =
        e.target instanceof Element
          ? e.target
          : typeof document.elementFromPoint === "function"
          ? document.elementFromPoint(rawX, rawY)
          : null;

      isOverTextField = Boolean(el?.closest?.('input, textarea, [contenteditable="true"]'));
      isInteractive =
        !isOverTextField &&
        Boolean(el?.closest?.('a, button, [role="button"], [data-cursor], [data-cursor-text], .chip, .shim, .ghost, [tabindex]'));

      const labeledEl = el?.closest?.('[data-cursor-text], [data-cursor="explore"], [data-cursor="view"], [data-cursor="drag"], [data-cursor="play"]');
      if (labeledEl && !isOverTextField) {
        targetLabel = (labeledEl.getAttribute("data-cursor-text") || labeledEl.getAttribute("data-cursor") || "").toUpperCase();
      } else {
        targetLabel = "";
      }

      // Record point in ring buffer if not reduced motion and not over text field
      if (!prefersReducedMotion && !isOverTextField) {
        pointHead = (pointHead + 1) % CONFIG.maxPoints;
        const pt = points[pointHead];
        pt.x = rawX;
        pt.y = rawY;
        pt.t = now;
        pt.speedFactor = speedFactor;
        if (totalPointsRecorded < CONFIG.maxPoints) totalPointsRecorded++;
      }

      startLoop();
    };

    const onPointerDown = () => {
      isPointerDown = true;
      startLoop();
    };

    const onPointerUp = () => {
      if (isPointerDown) {
        isPointerDown = false;
      }
    };

    const onPointerEnter = (e: MouseEvent) => {
      isInsideWindow = true;
      rawX = e.clientX;
      rawY = e.clientY;
      lastX = rawX;
      lastY = rawY;
      lastMoveTime = performance.now();
      startLoop();
    };

    const onPointerLeave = () => {
      isInsideWindow = false;
      isPointerDown = false;
      startLoop();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        lastMoveTime = performance.now();
        startLoop();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseenter", onPointerEnter);
    document.addEventListener("mouseleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Continuous Animation Frame Loop
    const loop = (timestamp: number) => {
      if (!isLoopRunning) return;

      const dt = 16.6; // normalized step
      const targetOpacity = isInsideWindow && !isOverTextField ? 1 : 0;
      // Fade in/out over 200ms
      const fadeStep = dt / CONFIG.fadeDurationMs;
      if (currentOpacity < targetOpacity) {
        currentOpacity = Math.min(targetOpacity, currentOpacity + fadeStep);
      } else if (currentOpacity > targetOpacity) {
        currentOpacity = Math.max(targetOpacity, currentOpacity - fadeStep);
      }

      // Hover scale lerp: 2.2x over interactive, 0.7x on press, 1.0 default
      let targetScaleVal = 1.0;
      if (isPointerDown) {
        targetScaleVal = CONFIG.downScale;
      } else if (labelProgress > 0.05) {
        targetScaleVal = 2.6;
      } else if (isInteractive) {
        targetScaleVal = CONFIG.hoverScale;
      }
      currentScale += (targetScaleVal - currentScale) * 0.22;

      // Update label progress
      if (targetLabel && targetLabel !== currentLabel) {
        currentLabel = targetLabel;
      }
      const targetLabelProg = targetLabel ? 1 : 0;
      labelProgress += (targetLabelProg - labelProgress) * 0.2;
      if (!targetLabel && labelProgress < 0.02) {
        currentLabel = "";
      }

      // Hover ring lerp
      const targetRing = isInteractive && !isPointerDown ? 1 : 0;
      currentHoverRing += (targetRing - currentHoverRing) * 0.2;

      // Decay smoothed speed gradually
      smoothedSpeed *= 0.94;

      ctx.clearRect(0, 0, width, height);

      // Collect active trail points into spinePoints (ordered from head to tail)
      let spineCount = 0;
      if (!prefersReducedMotion) {
        const countToCheck = Math.min(totalPointsRecorded, CONFIG.maxPoints);

        // Connect raw pointer head coordinates if within reasonable distance
        const p0 = points[pointHead];
        const distToHead = Math.hypot(rawX - p0.x, rawY - p0.y);
        if (distToHead > 1 && distToHead < 120) {
          const headSp = spinePoints[0];
          headSp.x = rawX;
          headSp.y = rawY;
          headSp.t = timestamp;
          headSp.speedFactor = p0.speedFactor;
          spineCount = 1;
        }

        for (let i = 0; i < countToCheck; i++) {
          const idx = (pointHead - i + CONFIG.maxPoints) % CONFIG.maxPoints;
          const pt = points[idx];
          const age = timestamp - pt.t;
          if (age < CONFIG.trailLifetimeMs) {
            const sp = spinePoints[spineCount];
            sp.x = pt.x;
            sp.y = pt.y;
            sp.t = pt.t;
            sp.speedFactor = pt.speedFactor;
            spineCount++;
          } else {
            break;
          }
        }
      }

      // 1. DRAW LINE IN THE MIDDLE
      if (spineCount >= 2 && currentOpacity > 0.01) {
        const trailThicknessMultiplier = isInteractive ? 1.45 : 1.0;

        // Calculate unit normal vector at each spine point
        for (let i = 0; i < spineCount; i++) {
          let dx = 0;
          let dy = 0;
          if (i === 0) {
            dx = spinePoints[0].x - spinePoints[1].x;
            dy = spinePoints[0].y - spinePoints[1].y;
          } else if (i === spineCount - 1) {
            dx = spinePoints[spineCount - 2].x - spinePoints[spineCount - 1].x;
            dy = spinePoints[spineCount - 2].y - spinePoints[spineCount - 1].y;
          } else {
            dx = spinePoints[i - 1].x - spinePoints[i + 1].x;
            dy = spinePoints[i - 1].y - spinePoints[i + 1].y;
          }
          const len = Math.hypot(dx, dy) || 1;
          ribbonNormals[i].nx = -dy / len;
          ribbonNormals[i].ny = dx / len;
        }

        // Draw clean light line in the middle (single smooth path, no orange ribbon, no dots/circles)
        const baseHalfWidth = 1.6; // ~3.2px total width near head, tapering to needle tip
        for (let i = 0; i < spineCount; i++) {
          const pt = spinePoints[i];
          const ageRatio = Math.min(1, Math.max(0, (timestamp - pt.t) / CONFIG.trailLifetimeMs));
          const decay = Math.pow(1 - ageRatio, 1.2);
          const hw = Math.max(0.2, baseHalfWidth * decay * (isInteractive ? 1.3 : 1.0));
          const norm = ribbonNormals[i];
          ribbonLeft[i].x = pt.x + norm.nx * hw;
          ribbonLeft[i].y = pt.y + norm.ny * hw;
          ribbonRight[i].x = pt.x - norm.nx * hw;
          ribbonRight[i].y = pt.y - norm.ny * hw;
        }

        const headPt = spinePoints[0];
        const tailPt = spinePoints[spineCount - 1];
        const grad = ctx.createLinearGradient(headPt.x, headPt.y, tailPt.x, tailPt.y);
        grad.addColorStop(0, bone(0.95 * currentOpacity));
        grad.addColorStop(0.35, bone(0.80 * currentOpacity));
        grad.addColorStop(0.7, bone(0.35 * currentOpacity));
        grad.addColorStop(1, bone(0));

        ctx.save();
        ctx.globalCompositeOperation = "source-over";
        ctx.beginPath();
        ctx.moveTo(ribbonLeft[0].x, ribbonLeft[0].y);

        // Left edge forward with quadratic smoothing
        for (let i = 0; i < spineCount - 1; i++) {
          const mx = (ribbonLeft[i].x + ribbonLeft[i + 1].x) * 0.5;
          const my = (ribbonLeft[i].y + ribbonLeft[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(ribbonLeft[i].x, ribbonLeft[i].y, mx, my);
        }

        // Taper into needle tail point
        ctx.lineTo(tailPt.x, tailPt.y);

        // Right edge backward with quadratic smoothing
        for (let i = spineCount - 1; i > 0; i--) {
          const mx = (ribbonRight[i].x + ribbonRight[i - 1].x) * 0.5;
          const my = (ribbonRight[i].y + ribbonRight[i - 1].y) * 0.5;
          ctx.quadraticCurveTo(ribbonRight[i].x, ribbonRight[i].y, mx, my);
        }

        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      }

      // 2. DRAW SPARK HEAD (Raw position for zero lag)
      if (currentOpacity > 0.005) {
        // Breathing pulse when idle (scale 1.0 to 1.15 over 1.6s)
        const isStationary = spineCount <= 1;
        let pulseScale = 1.0;
        if (!prefersReducedMotion && isStationary && !isInteractive && !isPointerDown) {
          const phase = ((timestamp % CONFIG.pulsePeriodMs) / CONFIG.pulsePeriodMs) * Math.PI * 2;
          pulseScale = 1.0 + 0.15 * (0.5 + 0.5 * Math.sin(phase));
        }

        const headScale = currentScale * pulseScale;
        const currentCoreR = CONFIG.coreRadius * headScale;
        const currentHaloR = CONFIG.haloRadius * headScale;

        ctx.save();

        // Soft saffron halo (~28px across default)
        const haloGrad = ctx.createRadialGradient(rawX, rawY, 0, rawX, rawY, currentHaloR);
        haloGrad.addColorStop(0, saffron(0.75 * currentOpacity));
        haloGrad.addColorStop(0.35, saffron(0.4 * currentOpacity));
        haloGrad.addColorStop(0.7, saffron(0.12 * currentOpacity));
        haloGrad.addColorStop(1, saffron(0));

        ctx.beginPath();
        ctx.arc(rawX, rawY, currentHaloR, 0, Math.PI * 2);
        ctx.fillStyle = haloGrad;
        ctx.fill();

        // Render contextual micro-label badge or sleek bone core
        if (labelProgress > 0.05 && currentLabel) {
          ctx.save();
          const badgeW = Math.max(56, currentLabel.length * 7.5 + 22);
          const badgeH = 26;
          const badgeR = 13;
          ctx.beginPath();
          if (typeof ctx.roundRect === "function") {
            ctx.roundRect(rawX - badgeW / 2, rawY - badgeH / 2, badgeW, badgeH, badgeR);
          } else {
            ctx.rect(rawX - badgeW / 2, rawY - badgeH / 2, badgeW, badgeH);
          }
          ctx.fillStyle = isLightMode
            ? `rgba(18, 20, 24, ${0.92 * labelProgress * currentOpacity})`
            : `rgba(8, 12, 28, ${0.92 * labelProgress * currentOpacity})`;
          ctx.fill();
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = saffron(0.9 * labelProgress * currentOpacity);
          ctx.stroke();

          ctx.font = "600 10px var(--font-mono), monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = saffron(labelProgress * currentOpacity);
          ctx.fillText(currentLabel, rawX, rawY + 0.5);
          ctx.restore();
        } else {
          // Bone core (5px diameter default)
          ctx.beginPath();
          ctx.arc(rawX, rawY, currentCoreR, 0, Math.PI * 2);
          ctx.fillStyle = bone(currentOpacity);
          ctx.shadowColor = saffron(0.9 * currentOpacity);
          ctx.shadowBlur = 8;
          ctx.fill();
        }

        ctx.restore();
      }

      // Idle stop condition:
      // Stop the loop when there is nothing to draw (no trail, ball hidden)
      const isCompletelyIdle =
        currentOpacity < 0.005 &&
        spineCount === 0 &&
        timestamp - lastActiveTime > 1000;

      if (isCompletelyIdle) {
        stopLoop();
      } else {
        rafId = requestAnimationFrame(loop);
      }
    };

    // Initial kick to ensure canvas is ready
    startLoop();

    return () => {
      themeObserver.disconnect();
      document.documentElement.classList.remove("has-trail");
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseenter", onPointerEnter);
      document.removeEventListener("mouseleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      stopLoop();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 9999,
        width: "100vw",
        height: "100vh",
      }}
    />
  );
}
