"use client";

import React, { useRef, useEffect } from "react";
import { SKILLS } from "@/lib/skills";
import { CHAPTERS } from "@/lib/story";

interface ConstellationRadarProps {
  activeChapterIndex: number;
}

export default function ConstellationRadar({ activeChapterIndex }: ConstellationRadarProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Compute unlocked skills up to the active chapter
  const unlockedSkillNames = new Set<string>();
  for (let i = 0; i <= activeChapterIndex && i < CHAPTERS.length; i++) {
    CHAPTERS[i].unlocks.forEach((skillName) => unlockedSkillNames.add(skillName));
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId: number;
    let angle = 0;

    const size = 120;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const render = () => {
      angle += 0.008;
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;

      // Draw faint orbital guide rings
      ctx.strokeStyle = "rgba(150, 160, 180, 0.15)";
      ctx.lineWidth = 1;
      [22, 38, 52].forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Center "Zero" core
      ctx.beginPath();
      ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "#F2A93B";
      ctx.fill();

      // Collect points of unlocked skills
      const unlockedPoints: { x: number; y: number }[] = [];

      SKILLS.forEach((s, idx) => {
        const isUnlocked = unlockedSkillNames.has(s.name);
        const orbitR = 20 + (idx % 3) * 15;
        const theta = angle + (idx / SKILLS.length) * Math.PI * 2;
        const x = cx + Math.cos(theta) * orbitR;
        const y = cy + Math.sin(theta) * orbitR;

        if (isUnlocked) {
          unlockedPoints.push({ x, y });

          // Draw node
          ctx.beginPath();
          ctx.arc(x, y, 2.8, 0, Math.PI * 2);
          ctx.fillStyle = s.color || "#F2A93B";
          ctx.shadowColor = s.color || "#F2A93B";
          ctx.shadowBlur = 6;
          ctx.fill();
          ctx.shadowBlur = 0;
        } else {
          // Dim inactive star
          ctx.beginPath();
          ctx.arc(x, y, 1.2, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(150, 160, 180, 0.25)";
          ctx.fill();
        }
      });

      // Connect unlocked points with saffron threads
      if (unlockedPoints.length > 1) {
        ctx.strokeStyle = "rgba(242, 169, 59, 0.28)";
        ctx.lineWidth = 0.8;
        for (let i = 0; i < unlockedPoints.length - 1; i++) {
          ctx.beginPath();
          ctx.moveTo(unlockedPoints[i].x, unlockedPoints[i].y);
          ctx.lineTo(unlockedPoints[i + 1].x, unlockedPoints[i + 1].y);
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(rafId);
  }, [unlockedSkillNames]);

  return (
    <div className="constellation-radar-wrap font-mono" title={`Constellation: ${unlockedSkillNames.size} of 31 skills unlocked`}>
      <canvas ref={canvasRef} style={{ width: "60px", height: "60px", display: "block" }} />
      <div className="radar-readout">
        <span className="radar-count">{unlockedSkillNames.size}</span>
        <span className="radar-total">/31</span>
      </div>
    </div>
  );
}
