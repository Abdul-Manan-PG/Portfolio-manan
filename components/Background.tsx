"use client";
import { useEffect } from "react";

export default function Background() {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const s = document.documentElement.style;
      s.setProperty("--mx", `${e.clientX}px`);
      s.setProperty("--my", `${e.clientY}px`);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  return (
    <div className="bg" aria-hidden="true">
      <div className="grid" />
      <div className="blob a" />
      <div className="blob b" />
      <div className="spot" />
      <div className="dial" />
      <div className="dots" />
      <div className="grain" />
      <div className="frame" />
      <i className="meteor" style={{ left: "70%", animationDelay: "1s" }} />
      <i className="meteor" style={{ left: "90%", animationDelay: "3.5s" }} />
      <i className="meteor" style={{ left: "40%", animationDelay: "5s" }} />
    </div>
  );
}
