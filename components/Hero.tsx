"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { SKILLS } from "@/lib/skills";

const GOLDEN = 2.39996; // golden angle: spreads the incoming logos evenly
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Position a chip relative to the stage centre (chips are anchored at 50% / 50%). */
function place(el: HTMLElement, x: number, y: number, s = 1, r = 0) {
  el.style.transform = `translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) scale(${s}) rotate(${r}deg)`;
}

const cssVar = (name: string, v: string | number) => ({ [name]: v }) as React.CSSProperties;

export default function Hero() {
  const stageRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stage = stageRef.current!;
    const photo = photoRef.current!;
    const intro = introRef.current!;
    const cue = cueRef.current!;
    const chips = () => chipRefs.current.filter(Boolean) as HTMLDivElement[];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let alive = true;
    let live = false;
    let ticking = false;
    let vw = innerWidth;
    let vh = innerHeight;
    let pos: [number, number][] = [];

    // Every refresh starts at the top, with scrolling locked until the intro finishes.
    history.scrollRestoration = "manual";
    scrollTo(0, 0);
    document.documentElement.style.overflow = "hidden";

    const wait = async (ms: number) => {
      await sleep(ms);
      if (!alive) throw new Error("cancelled");
    };

    /** Final resting positions: two arcs of logos on either side of the photo. */
    const layout = () => {
      vw = innerWidth;
      vh = innerHeight;
      const mobile = vw < 640;
      let h = Math.min(vh * 0.8, vw * 0.8 * 1.5);
      if (vw <= 900) h = Math.min(vh * 0.62, vw * 0.9 * 1.5);
      const cs = mobile ? 42 : 58;
      const halfW = h / 1.5 / 2;
      const n = Math.ceil(SKILLS.length / 2);
      stage.style.setProperty("--ph", `${h}px`);
      stage.style.setProperty("--cs", `${cs}px`);
      pos = SKILLS.map((_, i) => {
        const side = i % 2 ? 1 : -1;
        const k = i >> 1;
        const t = (k + 0.5) / n;
        const bulge = 1 - Math.pow(2 * t - 1, 2);
        const x = side * (halfW * (mobile ? 0.6 : 1) + cs * 0.8 + bulge * (mobile ? 14 : 80) + (k % 2) * (mobile ? 0 : 36));
        return [x, (t - 0.5) * h * 0.88] as [number, number];
      });
      if (live) update();
    };

    /** Scroll choreography: logos fall away, photo drifts right, intro reveals. */
    const update = () => {
      ticking = false;
      if (!live) return;
      const y = scrollY;
      const p = clamp(y / (vh * 0.9));
      const wide = vw > 900;
      intro.classList.toggle("show-intro", y > vh * 0.12);
      cue.classList.toggle("on", y < 24);
      chips().forEach((c, i) => {
        const q = clamp(p * 1.25 - (i % 6) * 0.03);
        const dy = q * q * vh * (1.1 + (i % 5) * 0.15);
        place(c, pos[i][0] * (1 + q * 0.25), pos[i][1] + dy, 1 - q * 0.3, (i % 2 ? 1 : -1) * q * 50);
        c.style.opacity = String(1 - clamp(q * 1.3));
      });
      photo.style.transform = `translate(calc(-50% + ${wide ? p * vw * 0.2 : 0}px),-50%) scale(${1 - p * 0.1})`;
      photo.style.opacity = String(wide ? 1 : 1 - p * 0.55);
      stage.style.setProperty("--fade", String(p));
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    const run = async () => {
      const list = chips();
      const track = trackRef.current!;
      const fill = fillRef.current!;
      const pct = pctRef.current!;
      const loader = loaderRef.current!;
      const R = Math.hypot(vw, vh) * 0.6;

      // 1) Logos fly in and bump into the loader bar
      if (!reduce) {
        list.forEach((c, i) => {
          c.style.transition = "none";
          place(c, Math.cos(i * GOLDEN) * R, Math.sin(i * GOLDEN) * R, 0.6, 0);
        });
        await wait(250);
        let done = 0;
        list.forEach((c, i) =>
          setTimeout(() => {
            if (!alive) return;
            c.style.transition = "transform .85s cubic-bezier(.5,0,.9,.45),opacity .2s";
            c.style.opacity = "1";
            place(c, Math.cos(i * GOLDEN) * 9, Math.sin(i * GOLDEN) * 2.4, 0.7, i % 2 ? 200 : -200);
            setTimeout(() => {
              if (!alive) return;
              c.style.transition = "opacity .15s, transform .15s";
              c.style.opacity = "0";
              place(c, 0, 0, 0.2, 0);
              done++;
              const p = Math.round((done / list.length) * 100);
              fill.style.width = `${p}%`;
              pct.textContent = `${p}%`;
              track.classList.add("hit");
              setTimeout(() => track.classList.remove("hit"), 130);
            }, 840);
          }, i * 190)
        );
        await wait(list.length * 190 + 1100);
      }

      // 2) 100% then vibrate
      fill.style.width = "100%";
      pct.textContent = "100%";
      loader.classList.add("shake");
      await wait(reduce ? 100 : 900);
      loader.classList.remove("shake");
      loader.classList.add("out");

      // 3) Blast: flash, shockwave, sparks, then logos burst to their positions
      flashRef.current?.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 700, easing: "ease-out" });
      ringRef.current?.animate(
        [{ opacity: 0.9, transform: "scale(1)" }, { opacity: 0, transform: "scale(40)" }],
        { duration: 1000, easing: "cubic-bezier(.1,.7,.3,1)" }
      );
      for (let i = 0; i < 36; i++) {
        const s = document.createElement("i");
        s.className = "spark";
        const color = i % 3 === 0 ? "var(--ink)" : "var(--signal)";
        s.style.background = color;
        s.style.boxShadow = `0 0 12px ${color}`;
        stage.appendChild(s);
        const a = Math.random() * Math.PI * 2;
        const d = 120 + Math.random() * Math.max(vw, vh) * 0.6;
        s.animate(
          [
            { transform: "translate(0,0) scale(1)", opacity: 1 },
            { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(0)`, opacity: 0 },
          ],
          { duration: 800 + Math.random() * 700, easing: "cubic-bezier(.1,.8,.3,1)" }
        ).onfinish = () => s.remove();
      }
      list.forEach((c) => {
        c.style.transition = "none";
        c.style.opacity = "0";
        place(c, 0, 0, 0.2, 540);
      });
      void stage.offsetWidth; // force reflow so the next transition animates
      list.forEach((c, i) => {
        c.style.transition = `transform 1.3s cubic-bezier(.16,1.35,.3,1) ${i * 20}ms, opacity .3s ${i * 20}ms`;
        c.style.opacity = "1";
        place(c, pos[i][0], pos[i][1], 1, 0);
      });
      photo.style.opacity = "1";
      photo.classList.add("on");

      // 4) Hand over to scroll
      await wait(1900);
      setLoaded(true);
      list.forEach((c) => {
        c.style.transition = "none";
        c.classList.add("float");
      });
      live = true;
      document.documentElement.style.overflow = "";
      cue.classList.add("on");
      update();
    };

    layout();
    addEventListener("resize", layout);
    addEventListener("scroll", onScroll, { passive: true });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      if (alive) run().catch(() => {});
    });

    return () => {
      alive = false;
      removeEventListener("resize", layout);
      removeEventListener("scroll", onScroll);
      document.documentElement.style.overflow = "";
    };
  }, []);

  return (
    <header className="hero">
      <div className="stage" ref={stageRef}>
        <div className="photo" ref={photoRef}>
          <div className="photo-in">
            <div className="floor" />
            <Image src="/manan.webp" alt="Abdul Manan in a navy suit" width={733} height={1100} priority />
          </div>
        </div>

        {SKILLS.map((s, i) => (
          <div key={s.name} className="chip" ref={(el) => { chipRefs.current[i] = el; }} style={cssVar("--c", s.color)}>
            <div className="chip-in" style={{ animationDelay: `${-i * 0.37}s` }}>
              <div className="ico">{s.glyph}</div>
              <small>{s.name}</small>
            </div>
          </div>
        ))}

        <div className="ring" ref={ringRef} />
        <div className="flash" ref={flashRef} />

        {!loaded && (
          <div className="loader" ref={loaderRef}>
            <div className="lbl">booting portfolio…</div>
            <div className="track" ref={trackRef}>
              <div className="fill" ref={fillRef} />
            </div>
            <div className="pct" ref={pctRef}>0%</div>
          </div>
        )}

        <section className="intro" ref={introRef}>
          <div className="pill rv" style={cssVar("--d", ".1s")}><b /> Open to internships &amp; collaborations</div>
          <h1>
            <span className="w" style={cssVar("--i", 0)}>AI</span>
            <span className="w" style={cssVar("--i", 1)}>Software</span>
            <span className="w" style={cssVar("--i", 2)}>Engineer</span>
            <span className="w" style={cssVar("--i", 3)}>&amp;</span>
            <span className="route-wrap">
              <span className="w" style={cssVar("--i", 4)}>System</span>
              <span className="w" style={cssVar("--i", 5)}>Architect</span>
              <svg className="route-line" viewBox="0 0 310 24" fill="none" preserveAspectRatio="none" aria-hidden="true">
                <path d="M 6 15 Q 85 4, 160 16 T 304 12" stroke="var(--signal)" strokeWidth="2" strokeLinecap="round" pathLength="1" />
                <circle cx="6" cy="15" r="3.5" fill="var(--signal)" />
                <circle cx="160" cy="16" r="3" fill="var(--signal)" />
                <circle cx="304" cy="12" r="3.5" fill="var(--signal)" />
              </svg>
            </span>
          </h1>
          <p className="sub rv" style={cssVar("--d", ".8s")}>
            <b>Abdul Manan</b> designs high-performance systems in C++, Express and Python, then ships them as products people use, like MessPro with 600+ active users.
          </p>
          <div className="row rv" style={cssVar("--d", "1s")}>
            <a className="shim" href="#skills">Explore my skills ↓</a>
            <a className="ghost" href="mailto:manan12345ch@gmail.com">Contact</a>
          </div>
          <div className="stats rv" style={cssVar("--d", "1.2s")}>
            <div><b>600+</b>live users</div>
            <div><b>2</b>hostels served</div>
            <div><b>{SKILLS.length}</b>technologies</div>
          </div>
        </section>

        <div className="cue" ref={cueRef}><span />scroll</div>
      </div>
    </header>
  );
}
