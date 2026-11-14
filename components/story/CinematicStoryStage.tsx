"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SkillIcon from "@/components/SkillIcon";
import type { IconKey } from "@/lib/skill-icons";

gsap.registerPlugin(ScrollTrigger);

interface ActData {
  id: string;
  era: string;
  title: string;
  tagline: string;
  skills: { name: string; icon: IconKey }[];
  project: { name: string; note: string };
  // Target orientation & scale for the 3D celestial constellation
  constellationRot: [number, number, number];
  constellationScale: number;
}

const ACTS: ActData[] = [
  {
    id: "act-1",
    era: "ERA 01 // MAY 2024",
    title: "THE SINGULARITY",
    tagline: "Pre-engineering student. Zero lines of code.",
    skills: [],
    project: { name: "Genesis Point", note: "Started from absolute zero with a single goal: build resilient systems." },
    constellationRot: [0.15, 0.2, 0],
    constellationScale: 0.85,
  },
  {
    id: "act-2",
    era: "ERA 02 // SUMMER 2024",
    title: "FOUNDATIONS & MEMORY",
    tagline: "Mastered C++ memory management, Python control flow, and relational schemas.",
    skills: [
      { name: "C++", icon: "cplusplus" },
      { name: "Python", icon: "python" },
      { name: "SQL Server", icon: "database" },
      { name: "JavaScript", icon: "javascript" },
    ],
    project: { name: "E-Voting & Game Store", note: "Object-oriented architecture & relational database schemas" },
    constellationRot: [0.35, 1.25, 0.15],
    constellationScale: 1.05,
  },
  {
    id: "act-3",
    era: "ERA 03 // WINTER 2024",
    title: "ALGORITHMS & LOW-LEVEL",
    tagline: "Built Dijkstra routing engines from scratch and wrote graphics in assembly.",
    skills: [
      { name: "Algorithms", icon: "leetcode" },
      { name: "Assembly", icon: "assembly" },
      { name: "Crow C++", icon: "crow" },
      { name: "Networks", icon: "network" },
    ],
    project: { name: "FastGo Logistics", note: "Custom max-heap & Dijkstra shortest-path engine without STL dependencies" },
    constellationRot: [-0.4, 2.3, -0.2],
    constellationScale: 1.15,
  },
  {
    id: "act-4",
    era: "ERA 04 // SPRING 2025",
    title: "DISTRIBUTED SCALE",
    tagline: "Led system architecture and deployed multi-hostel catering management.",
    skills: [
      { name: "AWS EC2", icon: "aws" },
      { name: "Nginx", icon: "nginx" },
      { name: "Docker", icon: "docker" },
      { name: "Redis", icon: "redis" },
      { name: "MongoDB", icon: "mongodb" },
    ],
    project: { name: "MessPro Platform", note: "Multi-hostel production service, Nginx reverse proxy, tested to 2000+ users" },
    constellationRot: [0.55, 3.8, 0.3],
    constellationScale: 1.25,
  },
  {
    id: "act-5",
    era: "ERA 05 // PRESENT",
    title: "INTELLIGENCE & SCALE",
    tagline: "Campus automation, AI search pipelines, and enterprise-grade cross-platform apps.",
    skills: [
      { name: ".NET C#", icon: "dotnet" },
      { name: "Flutter", icon: "flutter" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "Linux", icon: "linux" },
    ],
    project: { name: "UET Attendance & AI Systems", note: "QR verification, dynamic campus scheduling & vector retrieval pipelines" },
    constellationRot: [0.2, 5.2, 0.1],
    constellationScale: 1.3,
  },
];

export default function CinematicStoryStage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeActIndex, setActiveActIndex] = useState(0);

  // Jump to specific act via scrubber
  const scrollToAct = useCallback((actIndex: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const containerTop = rect.top + scrollTop;
    const scrollableDistance = container.offsetHeight - window.innerHeight;
    const targetY = containerTop + (actIndex / (ACTS.length - 1)) * scrollableDistance;

    window.scrollTo({
      top: targetY,
      behavior: "smooth",
    });
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 7.5);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    // Dynamic colors from theme
    const getColors = () => {
      const computed = getComputedStyle(document.documentElement);
      const sig = computed.getPropertyValue("--signal").trim() || "#F2A93B";
      const til = computed.getPropertyValue("--tile").trim() || "#3E63DD";
      return { signal: new THREE.Color(sig), tile: new THREE.Color(til) };
    };

    let { signal, tile } = getColors();

    // 2. Celestial Constellation Group
    // Positioned on the RIGHT side of the viewport so it never collides with narrative text
    const constellationGroup = new THREE.Group();
    const isDesktop = window.innerWidth >= 1024;
    const baseOffsetX = isDesktop ? 2.3 : 0;
    const baseOffsetY = isDesktop ? 0 : -0.6;
    const baseScale = isDesktop ? 1 : 0.72;

    constellationGroup.position.set(baseOffsetX, baseOffsetY, 0);
    constellationGroup.scale.setScalar(baseScale * ACTS[0].constellationScale);
    scene.add(constellationGroup);

    // 3. Central Crystalline Core
    // Layer A: Wireframe outer icosahedron
    const coreGeom = new THREE.IcosahedronGeometry(0.78, 1);
    const coreMat = new THREE.MeshBasicMaterial({
      color: signal,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
    });
    const coreMesh = new THREE.Mesh(coreGeom, coreMat);
    constellationGroup.add(coreMesh);

    // Layer B: Inner faceted octahedron
    const innerGeom = new THREE.OctahedronGeometry(0.42, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: tile,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
    });
    const innerMesh = new THREE.Mesh(innerGeom, innerMat);
    constellationGroup.add(innerMesh);

    // 4. Harmonic Orbital Rings (Foundations, Algorithms, Distributed Scale)
    const ringConfigs = [
      { radius: 1.65, tiltX: 0.28, tiltZ: 0.12, color: signal, opacity: 0.35, segments: 96 },
      { radius: 2.5, tiltX: -0.42, tiltZ: 0.32, color: tile, opacity: 0.32, segments: 120 },
      { radius: 3.35, tiltX: 0.55, tiltZ: -0.22, color: signal, opacity: 0.25, segments: 144 },
    ];

    const ringMeshes: THREE.Line[] = [];
    const ringGroups: THREE.Group[] = [];

    ringConfigs.forEach((cfg, idx) => {
      const ringGroup = new THREE.Group();
      ringGroup.rotation.x = cfg.tiltX;
      ringGroup.rotation.z = cfg.tiltZ;
      constellationGroup.add(ringGroup);
      ringGroups.push(ringGroup);

      const ringGeom = new THREE.BufferGeometry();
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= cfg.segments; i++) {
        const theta = (i / cfg.segments) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(theta) * cfg.radius, 0, Math.sin(theta) * cfg.radius));
      }
      ringGeom.setFromPoints(pts);

      const ringMat = new THREE.LineBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
      });
      const ring = new THREE.Line(ringGeom, ringMat);
      ringGroup.add(ring);
      ringMeshes.push(ring);

      // Add Skill Satellites along each ring (clean, well-spaced diamond nodes)
      const satelliteCount = 4 + idx * 3;
      for (let s = 0; s < satelliteCount; s++) {
        const angle = (s / satelliteCount) * Math.PI * 2 + idx * 0.4;
        const satGeom = new THREE.OctahedronGeometry(0.07 + (s % 2) * 0.02, 0);
        const satMat = new THREE.MeshBasicMaterial({
          color: s % 2 === 0 ? signal : tile,
          wireframe: true,
          transparent: true,
          opacity: 0.75,
        });
        const satellite = new THREE.Mesh(satGeom, satMat);
        satellite.position.set(
          Math.cos(angle) * cfg.radius,
          (Math.sin(angle * 3) * 0.06),
          Math.sin(angle) * cfg.radius
        );
        ringGroup.add(satellite);
      }
    });

    // 5. Subtle Ambient Dust Particles (Deep Space Feel)
    const particleCount = 110;
    const particleGeom = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let p = 0; p < particleCount; p++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 2.0 + Math.random() * 3.2;
      const sinPhi = Math.sin(phi);
      particlePositions[p * 3] = r * sinPhi * Math.cos(theta);
      particlePositions[p * 3 + 1] = r * sinPhi * Math.sin(theta);
      particlePositions[p * 3 + 2] = r * Math.cos(phi);
    }
    particleGeom.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: signal,
      size: 0.045,
      transparent: true,
      opacity: 0.4,
    });
    const particleSystem = new THREE.Points(particleGeom, particleMat);
    constellationGroup.add(particleSystem);

    // 6. GSAP ScrollTrigger Choreography across Acts
    const constellationAnim = {
      rotX: ACTS[0].constellationRot[0],
      rotY: ACTS[0].constellationRot[1],
      rotZ: ACTS[0].constellationRot[2],
      scale: ACTS[0].constellationScale,
    };

    const scrollTriggerInstance = ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "bottom bottom",
      scrub: 1.0,
      onUpdate: (self) => {
        const progress = self.progress;
        const totalActs = ACTS.length;
        const rawIndex = progress * (totalActs - 1);
        const lowerIndex = Math.floor(rawIndex);
        const upperIndex = Math.min(lowerIndex + 1, totalActs - 1);
        const fraction = rawIndex - lowerIndex;

        // Current act index for text HUD
        const currentAct = Math.min(totalActs - 1, Math.round(rawIndex));
        setActiveActIndex(currentAct);

        // Smoothly interpolate rotation and scale between adjacent acts
        const actA = ACTS[lowerIndex];
        const actB = ACTS[upperIndex];

        constellationAnim.rotX = actA.constellationRot[0] + (actB.constellationRot[0] - actA.constellationRot[0]) * fraction;
        constellationAnim.rotY = actA.constellationRot[1] + (actB.constellationRot[1] - actA.constellationRot[1]) * fraction;
        constellationAnim.rotZ = actA.constellationRot[2] + (actB.constellationRot[2] - actA.constellationRot[2]) * fraction;
        constellationAnim.scale = actA.constellationScale + (actB.constellationScale - actA.constellationScale) * fraction;
      },
    });

    // 7. Interactive Parallax on Mouse Move
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 0.4;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 0.4;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    // 8. Animation & Render Loop
    let rafId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      const dt = clock.getDelta();

      // Smooth mouse lerp
      currentMouseX += (targetMouseX - currentMouseX) * 0.05;
      currentMouseY += (targetMouseY - currentMouseY) * 0.05;

      // Autonomous rotation + scroll interpolation + mouse parallax
      constellationGroup.rotation.x = constellationAnim.rotX + currentMouseY;
      constellationGroup.rotation.y = constellationAnim.rotY + currentMouseX;
      constellationGroup.rotation.z = constellationAnim.rotZ;

      const currentBaseScale = (window.innerWidth >= 1024 ? 1 : 0.72) * constellationAnim.scale;
      constellationGroup.scale.setScalar(currentBaseScale);

      // Micro internal rotations
      coreMesh.rotation.x += dt * 0.2;
      coreMesh.rotation.y += dt * 0.3;
      innerMesh.rotation.x -= dt * 0.35;
      innerMesh.rotation.y -= dt * 0.25;

      ringGroups.forEach((rg, i) => {
        rg.rotation.y += dt * (0.12 + i * 0.06);
      });

      particleSystem.rotation.y += dt * 0.03;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    animate();

    // 9. Handle Window Resize
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      const desktopNow = w >= 1024;
      constellationGroup.position.set(desktopNow ? 2.3 : 0, desktopNow ? 0 : -0.6, 0);
    };
    window.addEventListener("resize", handleResize);

    // 10. Theme observer to re-color 3D meshes dynamically
    const themeObserver = new MutationObserver(() => {
      const colors = getColors();
      coreMat.color = colors.signal;
      innerMat.color = colors.tile;
      particleMat.color = colors.signal;
      ringMeshes.forEach((mesh, idx) => {
        (mesh.material as THREE.LineBasicMaterial).color = idx % 2 === 0 ? colors.signal : colors.tile;
      });
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      themeObserver.disconnect();
      scrollTriggerInstance.kill();
      renderer.dispose();
      coreGeom.dispose();
      innerGeom.dispose();
      particleGeom.dispose();
    };
  }, []);

  const activeAct = ACTS[activeActIndex];

  return (
    <section
      id="journey"
      ref={containerRef}
      className="cinematic-story-container"
      style={{
        position: "relative",
        height: "450vh",
        width: "100%",
      }}
      aria-label="Chronological Engineering Journey"
    >
      {/* Sticky Fullscreen Stage */}
      <div className="cinematic-sticky-stage">
        {/* Background Three.js WebGL Canvas */}
        <canvas
          ref={canvasRef}
          className="cinematic-canvas"
          aria-hidden="true"
        />

        {/* Narrative Content Overlay */}
        <div className="cinematic-content-overlay">
          {/* Left Column: Clean, Elegant Typography Card */}
          <div
            className="act-text-card"
            key={activeAct.id}
          >
            {/* Era pill */}
            <div className="act-era-pill font-mono">
              <span className="act-era-dot" aria-hidden="true" />
              <span>{activeAct.era}</span>
            </div>

            {/* Title */}
            <h2 className="act-title font-sans">
              {activeAct.title}
            </h2>

            {/* 1-sentence narrative tagline */}
            <p className="act-tagline font-sans">
              {activeAct.tagline}
            </p>

            {/* Visual Skill Badges Unlocked in this Era */}
            {activeAct.skills.length > 0 && (
              <div className="act-skills-row font-mono">
                {activeAct.skills.map((s) => (
                  <span
                    key={s.name}
                    className="act-skill-pill"
                  >
                    <span className="act-skill-icon">
                      <SkillIcon name={s.icon} />
                    </span>
                    <span>{s.name}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Milestone Project Highlight */}
            <div className="act-project-box font-mono">
              <div className="act-project-label">
                MILESTONE PRODUCTION CREATION
              </div>
              <div className="act-project-name">
                {activeAct.project.name}
              </div>
              <div className="act-project-note">
                {activeAct.project.note}
              </div>
            </div>

            {/* Deep Log Link */}
            <div>
              <Link
                href="/journey"
                className="act-deep-link font-mono"
              >
                <span>Read Full 17-Chapter Engineering Log &amp; Playable Labs</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Interactive Act Scrubber */}
          <div
            className="act-stepper font-mono"
            role="tablist"
            aria-label="Story Acts Navigation"
          >
            {ACTS.map((act, i) => {
              const isActive = i === activeActIndex;
              return (
                <button
                  key={act.id}
                  type="button"
                  className="act-step-btn"
                  onClick={() => scrollToAct(i)}
                  title={`${act.title} (${act.era})`}
                  aria-label={`Jump to Act ${i + 1}: ${act.title}`}
                  style={{ opacity: isActive ? 1 : 0.4 }}
                >
                  <span
                    className="act-step-dot"
                    style={{
                      width: isActive ? "8px" : "5px",
                      height: isActive ? "8px" : "5px",
                      background: isActive ? "var(--signal)" : "var(--mute)",
                      boxShadow: isActive ? "0 0 8px var(--signal)" : "none",
                    }}
                  />
                  <span
                    className="act-step-num"
                    style={{
                      color: isActive ? "var(--signal)" : "var(--mute)",
                    }}
                  >
                    0{i + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scroll Cue Indicator */}
        <div
          className="act-scroll-cue font-mono"
          style={{
            position: "absolute",
            bottom: "24px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 10,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "6px",
            fontSize: "10px",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "var(--mute)",
            pointerEvents: "none",
          }}
        >
          <span>Scroll to explore timeline</span>
          <span
            style={{
              width: "1px",
              height: "20px",
              background: "linear-gradient(to bottom, var(--signal), transparent)",
            }}
          />
        </div>
      </div>
    </section>
  );
}
