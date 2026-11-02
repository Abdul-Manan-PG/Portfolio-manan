"use client";
import { useEffect, useState } from "react";
import ThemeSwitcher from "./ThemeSwitcher";

export default function Navbar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const f = () => setShow(scrollY > 24);
    f();
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);

  return (
    <nav className={`nav${show ? " show" : ""}`} aria-label="Main">
      <span className="logo">abdul<i>.</i>manan</span>
      <a href="#skills">Skills</a>
      <a href="#skills">Projects</a>
      <a href="#skills">About</a>
      <a className="cta" href="mailto:manan12345ch@gmail.com">Hire me</a>
      <ThemeSwitcher />
    </nav>
  );
}
