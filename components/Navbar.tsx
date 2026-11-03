"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeSwitcher from "./ThemeSwitcher";

export default function Navbar() {
  const pathname = usePathname();
  const isProjectsPage = pathname === "/projects";
  const [show, setShow] = useState(isProjectsPage);
  const [activeSection, setActiveSection] = useState<string>(isProjectsPage ? "projects" : "");

  useEffect(() => {
    if (isProjectsPage) {
      setShow(true);
      setActiveSection("projects");
      return;
    }

    const handleScroll = () => {
      setShow(window.scrollY > 24);

      // Determine active section based on scroll position on home page
      const journeyEl = document.getElementById("journey") || document.getElementById("story");
      const skillsEl = document.getElementById("skills");
      const scrollPos = window.scrollY + 200;

      if (skillsEl && scrollPos >= skillsEl.offsetTop) {
        setActiveSection("skills");
      } else if (journeyEl && scrollPos >= journeyEl.offsetTop) {
        setActiveSection("journey");
      } else {
        setActiveSection("");
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isProjectsPage]);

  return (
    <nav className={`nav${show ? " show" : ""}`} aria-label="Main navigation">
      <Link href="/" className="logo">
        abdul<i>.</i>manan
      </Link>
      <Link
        href="/#journey"
        className={!isProjectsPage && (activeSection === "journey" || activeSection === "story") ? "active" : ""}
      >
        Journey
      </Link>
      <Link
        href="/#skills"
        className={!isProjectsPage && activeSection === "skills" ? "active" : ""}
      >
        Skills
      </Link>
      <Link
        href="/projects"
        className={isProjectsPage ? "active" : ""}
      >
        Projects
      </Link>
      <a className="cta" href="mailto:manan12345ch@gmail.com">
        Hire me
      </a>
      <ThemeSwitcher />
    </nav>
  );
}
