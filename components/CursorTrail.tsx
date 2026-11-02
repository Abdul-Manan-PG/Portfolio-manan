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
  ribbonHalfWidth: number; // 7.5px base half-width = 15px total ribbon width
  ribbonGlowMultiplier: number; // 2.2x outer glow ribbon
  spineWidth: number; // 2.8px hot core filament
  hoverScale: number; // 2.2x over interactive elements
  downScale: number; // 0.7x squeeze on pointer down
  fadeDurationMs: number; // 200ms fade in/out
  burstCountMin: number; // 10 particles
  burstCountMax: number; // 14 particles
  burstDurationMs: number; // 500ms
  burstSpeedMin: number; // 30px
  burstSpeedMax: number; // 80px
  pulsePeriodMs: number; // 1.6s breathing cycle (scale 1.0 to 1.15)
  defaultBone: string; // #ECE6D8
  defaultSaffron: string; // #F2A93B
}

const CONFIG: CursorConfig = {
  trailLifetimeMs: 700,
  maxPoints: 60,
  coreRadius: 2.5,
  haloRadius: 14,
  ribbonHalfWidth: 7.5,
  ribbonGlowMultiplier: 2.2,
  spineWidth: 2.8,
  hoverScale: 2.2,
  downScale: 0.7,
  fadeDurationMs: 200,
  burstCountMin: 10,
  burstCountMax: 14,
  burstDurationMs: 500,
  burstSpeedMin: 30,
  burstSpeedMax: 80,
  pulsePeriodMs: 1600,
  defaultBone: "#ECE6D8",
  defaultSaffron: "#F2A93B",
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

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  birth: number;
  duration: number;
  isSaffron: boolean;
  size: number;
  active: boolean;
}

interface BurstRing {
  x: number;
  y: number;
  birth: number;
  duration: number;
  maxRadius: number;
  active: boolean;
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
    const computed = getComputedStyle(document.documentElement);
    const saffronRgb = parseRgb(computed.getPropertyValue("--signal"), { r: 242, g: 169, b: 59 });
    const boneRgb = parseRgb(computed.getPropertyValue("--ink"), { r: 236, g: 230, b: 216 });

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

    // Pre-allocated particle pool
    const MAX_PARTICLES = 32;
    const particles: Particle[] = Array.from({ length: MAX_PARTICLES }, () => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      birth: 0,
      duration: 0,
      isSaffron: true,
      size: 2,
      active: false,
    }));

    // Pre-allocated burst ring
    const burstRing: BurstRing = {
      x: 0,
      y: 0,
      birth: 0,
      duration: 0,
      maxRadius: 0,
      active: false,
    };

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

    function emitBurst(x: number, y: number) {
      if (prefersReducedMotion) return;
      const now = performance.now();
      const count = CONFIG.burstCountMin + Math.floor(Math.random() * (CONFIG.burstCountMax - CONFIG.burstCountMin + 1));
      let emitted = 0;

      for (let i = 0; i < MAX_PARTICLES && emitted < count; i++) {
        const p = particles[i];
        if (!p.active) {
          const angle = Math.random() * Math.PI * 2;
          const dist = CONFIG.burstSpeedMin + Math.random() * (CONFIG.burstSpeedMax - CONFIG.burstSpeedMin);
          const duration = CONFIG.burstDurationMs * (0.8 + Math.random() * 0.4);
          p.x = x;
          p.y = y;
          p.vx = (Math.cos(angle) * dist) / (duration / 1000);
          p.vy = (Math.sin(angle) * dist) / (duration / 1000);
          p.birth = now;
          p.duration = duration;
          p.isSaffron = emitted % 2 === 0;
          p.size = 1.5 + Math.random() * 1.8;
          p.active = true;
          emitted++;
        }
      }

      burstRing.x = x;
      burstRing.y = y;
      burstRing.birth = now;
      burstRing.duration = 450;
      burstRing.maxRadius = 38;
      burstRing.active = true;

      startLoop();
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
        Boolean(el?.closest?.('a, button, [role="button"], [data-cursor="hover"], .chip, .shim, .ghost, [tabindex]'));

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

    const onPointerUp = (e: PointerEvent) => {
      if (isPointerDown) {
        isPointerDown = false;
        emitBurst(e.clientX, e.clientY);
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
      } else if (isInteractive) {
        targetScaleVal = CONFIG.hoverScale;
      }
      currentScale += (targetScaleVal - currentScale) * 0.22;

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

      // Check if particles or burst ring are active
      let hasActiveParticles = false;
      for (let i = 0; i < MAX_PARTICLES; i++) {
        if (particles[i].active) {
          hasActiveParticles = true;
          break;
        }
      }
      const hasActiveBurst = hasActiveParticles || burstRing.active;

      // 1. DRAW MOTION RIBBON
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

        // Draw Motion Ribbon Layer (Glow or Satin Body)
        const drawRibbonLayer = (baseHalfWidth: number, isGlow: boolean) => {
          ctx.save();
          ctx.globalCompositeOperation = isGlow ? "lighter" : "source-over";

          // Calculate Left and Right vertices with power decay curve
          for (let i = 0; i < spineCount; i++) {
            const pt = spinePoints[i];
            const ageRatio = Math.min(1, Math.max(0, (timestamp - pt.t) / CONFIG.trailLifetimeMs));
            const decay = Math.pow(1 - ageRatio, 1.25);
            const hw = baseHalfWidth * decay * pt.speedFactor * trailThicknessMultiplier;
            const norm = ribbonNormals[i];
            ribbonLeft[i].x = pt.x + norm.nx * hw;
            ribbonLeft[i].y = pt.y + norm.ny * hw;
            ribbonRight[i].x = pt.x - norm.nx * hw;
            ribbonRight[i].y = pt.y - norm.ny * hw;
          }

          // Linear gradient along ribbon length from head to tail
          const headPt = spinePoints[0];
          const tailPt = spinePoints[spineCount - 1];
          const grad = ctx.createLinearGradient(headPt.x, headPt.y, tailPt.x, tailPt.y);

          if (isGlow) {
            grad.addColorStop(0, saffron(0.42 * currentOpacity));
            grad.addColorStop(0.35, saffron(0.22 * currentOpacity));
            grad.addColorStop(0.7, saffron(0.08 * currentOpacity));
            grad.addColorStop(1, saffron(0));
          } else {
            grad.addColorStop(0, saffron(0.95 * currentOpacity));
            grad.addColorStop(0.35, saffron(0.80 * currentOpacity));
            grad.addColorStop(0.7, saffron(0.40 * currentOpacity));
            grad.addColorStop(1, saffron(0));
          }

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
        };

        // Layer 1: Ambient Luminous Glow Ribbon (2.2x wider, lighter)
        drawRibbonLayer(CONFIG.ribbonHalfWidth * CONFIG.ribbonGlowMultiplier, true);

        // Layer 2: Main Satin Motion Ribbon Body
        drawRibbonLayer(CONFIG.ribbonHalfWidth, false);

        // Layer 3: Hot Bone Core Spine Filament
        ctx.save();
        ctx.globalCompositeOperation = "source-over";
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 0; i < spineCount - 1; i++) {
          const pt = spinePoints[i];
          const nextPt = spinePoints[i + 1];
          const mx = (pt.x + nextPt.x) * 0.5;
          const my = (pt.y + nextPt.y) * 0.5;
          const ageRatio = Math.min(1, Math.max(0, (timestamp - pt.t) / CONFIG.trailLifetimeMs));
          const decay = Math.max(0, 1 - ageRatio);
          const alpha = 0.95 * decay * currentOpacity;
          const w = Math.max(0.5, CONFIG.spineWidth * decay * trailThicknessMultiplier);

          const prevPt = i > 0 ? spinePoints[i - 1] : pt;
          const startX = i === 0 ? pt.x : (prevPt.x + pt.x) * 0.5;
          const startY = i === 0 ? pt.y : (prevPt.y + pt.y) * 0.5;

          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.quadraticCurveTo(pt.x, pt.y, mx, my);
          ctx.strokeStyle = bone(alpha);
          ctx.lineWidth = w;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. DRAW BURST PARTICLES AND RING
      if (hasActiveBurst) {
        ctx.save();
        // Burst ring
        if (burstRing.active) {
          const elapsed = timestamp - burstRing.birth;
          if (elapsed < burstRing.duration) {
            const progress = elapsed / burstRing.duration;
            const radius = burstRing.maxRadius * Math.sin((progress * Math.PI) / 2);
            const ringAlpha = (1 - progress) * 0.85;
            ctx.beginPath();
            ctx.arc(burstRing.x, burstRing.y, radius, 0, Math.PI * 2);
            ctx.strokeStyle = saffron(ringAlpha);
            ctx.lineWidth = 1.5 * (1 - progress);
            ctx.stroke();
          } else {
            burstRing.active = false;
          }
        }

        // Particles
        for (let i = 0; i < MAX_PARTICLES; i++) {
          const p = particles[i];
          if (p.active) {
            const elapsed = timestamp - p.birth;
            if (elapsed < p.duration) {
              const progress = elapsed / p.duration;
              const easeOut = 1 - Math.pow(1 - progress, 2);
              const px = p.x + (p.vx * elapsed * (1 - progress * 0.5)) / 1000;
              const py = p.y + (p.vy * elapsed * (1 - progress * 0.5)) / 1000;
              const alpha = (1 - progress) * 0.9;

              ctx.beginPath();
              ctx.arc(px, py, p.size * (1 - progress * 0.4), 0, Math.PI * 2);
              ctx.fillStyle = p.isSaffron ? saffron(alpha) : bone(alpha);
              ctx.shadowColor = p.isSaffron ? saffron(alpha * 0.8) : bone(alpha * 0.8);
              ctx.shadowBlur = 6;
              ctx.fill();
            } else {
              p.active = false;
            }
          }
        }
        ctx.restore();
      }

      // 3. DRAW SPARK HEAD (Raw position for zero lag)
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

        // Bone core (5px diameter default)
        ctx.beginPath();
        ctx.arc(rawX, rawY, currentCoreR, 0, Math.PI * 2);
        ctx.fillStyle = bone(currentOpacity);
        ctx.shadowColor = saffron(0.9 * currentOpacity);
        ctx.shadowBlur = 8;
        ctx.fill();

        // Interactive saffron ring
        if (currentHoverRing > 0.01) {
          const ringR = currentHaloR * 1.15;
          ctx.beginPath();
          ctx.arc(rawX, rawY, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = saffron(currentHoverRing * 0.85 * currentOpacity);
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        ctx.restore();
      }

      // Idle stop condition:
      // Stop the loop when there is nothing to draw (no trail, no particles, ball hidden)
      const isCompletelyIdle =
        currentOpacity < 0.005 &&
        spineCount === 0 &&
        !hasActiveBurst &&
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
