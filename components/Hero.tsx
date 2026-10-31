"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { skills } from "@/lib/skills";
import { SkillCard } from "@/components/SkillCard";
import { useLoader } from "@/components/Providers";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function Hero() {
  const { loaderDone } = useLoader();
  const prefersReducedMotion = useReducedMotion();

  const heroRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const textContentRef = useRef<HTMLDivElement>(null);
  const cardsWrapperRef = useRef<HTMLDivElement>(null);
  const floatTweensRef = useRef<gsap.core.Tween[]>([]);

  // Kill float tweens on scroll to preserve GPU and CPU performance
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40 && floatTweensRef.current.length > 0) {
        floatTweensRef.current.forEach((tween) => tween.kill());
        floatTweensRef.current = [];
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      floatTweensRef.current.forEach((tween) => tween.kill());
      floatTweensRef.current = [];
    };
  }, []);

  useGSAP(
    () => {
      if (!loaderDone || !heroRef.current) return;

      const cardElements = gsap.utils.toArray<HTMLDivElement>(".skill-card-desktop");

      if (prefersReducedMotion) {
        gsap.set([photoRef.current, shadowRef.current, glowRef.current, cardElements], {
          opacity: 1,
          y: 0,
          scale: 1,
        });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // 1. Photo and ground shadow fade in (photo y 40 to 0)
      tl.fromTo(
        photoRef.current,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1.1 }
      );

      tl.fromTo(
        shadowRef.current,
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 0.9 },
        "<0.15"
      );

      // 2. Glow fades in next ("in that order")
      tl.fromTo(
        glowRef.current,
        { opacity: 0, scale: 0.88 },
        { opacity: 1, scale: 1, duration: 1.2 },
        ">"
      );

      // 3. Glow continuous slow pulse
      tl.add(() => {
        if (!glowRef.current) return;
        gsap.to(glowRef.current, {
          scale: 1.15,
          opacity: 0.85,
          duration: 4.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });

      // 4. Cards pop in (scale 0.6 to 1, opacity) with a stagger of 0.06s
      tl.fromTo(
        cardElements,
        {
          scale: 0.6,
          opacity: 0,
        },
        {
          scale: 1,
          opacity: 1,
          duration: 0.65,
          stagger: 0.06,
          ease: "back.out(1.4)",
          onComplete: () => {
            // Start looping float animation on each card
            cardElements.forEach((card) => {
              const randomY = 10 + Math.random() * 10; // 10 to 20px
              const randomRot = (Math.random() > 0.5 ? 1 : -1) * (2 + Math.random() * 1); // +/- 3deg
              const randomDuration = 3 + Math.random() * 2; // 3 to 5s
              const randomDelay = Math.random() * 1.5;

              const floatTween = gsap.to(card, {
                y: `+=${randomY}`,
                rotation: `+=${randomRot}`,
                duration: randomDuration,
                delay: randomDelay,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              });

              floatTweensRef.current.push(floatTween);
            });
          },
        },
        "-=0.6"
      );
    },
    {
      scope: heroRef,
      dependencies: [loaderDone, prefersReducedMotion],
    }
  );

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative h-screen min-h-[100dvh] w-full flex flex-col items-center justify-end overflow-hidden bg-background select-none"
    >
      {/* Large blurred radial glow (purple to blue, about 600px, mix-blend-screen) */}
      <div
        ref={glowRef}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[100px] pointer-events-none mix-blend-screen z-10 opacity-0"
        style={{
          background:
            "radial-gradient(circle, rgba(139, 92, 246, 0.6) 0%, rgba(56, 189, 248, 0.35) 45%, transparent 70%)",
        }}
      />

      {/* Soft elliptical contact shadow under his shoes (Ground Line) */}
      <div
        ref={shadowRef}
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-72 sm:w-80 md:w-96 h-6 sm:h-8 rounded-[100%] pointer-events-none z-10 blur-sm opacity-0"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.5) 50%, transparent 75%)",
        }}
      />

      {/* Hero photo: centered, height about 85vh, width auto, object-contain, subtle rim light */}
      <div
        ref={photoRef}
        className="relative z-20 flex flex-col items-center justify-end pointer-events-none opacity-0"
        style={{
          filter: "drop-shadow(0 0 25px rgba(56, 189, 248, 0.35))",
        }}
      >
        <Image
          src="/hero.png"
          alt="Abdul Manan"
          width={1024}
          height={1536}
          priority
          className="h-[85vh] w-auto object-contain select-none"
        />
      </div>

      {/* Floating 14 Skill Cards Arena (Desktop: Left and Right Clusters) */}
      <div
        ref={cardsWrapperRef}
        className="absolute inset-0 pointer-events-none z-20 hidden lg:block"
      >
        {skills.map((skill) => (
          <SkillCard
            key={skill.id}
            skill={skill}
            isAbsolute={true}
            className="skill-card-desktop opacity-0"
          />
        ))}
      </div>

      {/* Mobile/Tablet Skills Ribbon (cleanly displayed at bottom for smaller viewports) */}
      <div className="lg:hidden absolute bottom-4 left-0 right-0 z-30 px-4 flex overflow-x-auto gap-2 pb-2 scrollbar-none justify-center">
        {skills.slice(0, 6).map((skill) => (
          <SkillCard
            key={skill.id}
            skill={skill}
            isAbsolute={false}
            className="scale-90"
          />
        ))}
      </div>

      {/* Hero Text & CTA Content (Present in DOM, all at opacity 0 for now) */}
      <div
        ref={textContentRef}
        className="hero-text-content absolute inset-0 z-30 pointer-events-none flex flex-col items-center justify-center px-6 text-center"
      >
        <div className="max-w-3xl w-full mx-auto flex flex-col items-center">
          {/* Headline */}
          <h1 className="opacity-0 text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-foreground font-sans">
            Hi, I&apos;m Abdul Manan
          </h1>

          {/* Role */}
          <h2 className="opacity-0 text-xl sm:text-2xl md:text-3xl font-medium text-accent-blue mt-3 glow-text font-sans">
            Full-Stack Developer &amp; Technical Lead
          </h2>

          {/* Bio */}
          <p className="opacity-0 text-sm sm:text-base md:text-lg text-zinc-300 max-w-xl mt-4 leading-relaxed font-sans">
            CS student and co-founder of MessPro, building scalable backends and clean
            interfaces for 600+ real users.
          </p>

          {/* Two Buttons */}
          <div className="opacity-0 flex flex-wrap items-center justify-center gap-4 mt-8 pointer-events-auto">
            <a
              href="#projects"
              className="glass px-6 py-3 text-sm font-medium text-foreground hover:text-white hover:border-accent-purple/50 transition-all duration-300 shadow-lg hover:shadow-accent-purple/20"
            >
              View My Work
            </a>
            <a
              href="#contact"
              className="px-6 py-3 text-sm font-medium text-zinc-950 bg-foreground hover:bg-white rounded-2xl transition-all duration-300 shadow-md hover:scale-105"
            >
              Contact Me
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
