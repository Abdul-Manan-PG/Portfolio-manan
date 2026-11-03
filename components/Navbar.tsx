"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeSwitcher from "./ThemeSwitcher";

export default function Navbar() {
  const pathname = usePathname();
  const isJourneyPage = pathname === "/journey";
  const isProjectsPage = pathname === "/projects";
  const isHomePage = pathname === "/";
  const [show, setShow] = useState(isJourneyPage || isProjectsPage);
  const [activeSection, setActiveSection] = useState<string>(
    isJourneyPage ? "journey" : isProjectsPage ? "projects" : ""
  );

  useEffect(() => {
    if (isJourneyPage) {
      setShow(true);
      setActiveSection("journey");
      return;
    }

    if (isProjectsPage) {
      setShow(true);
      setActiveSection("projects");
      return;
    }

    const handleScroll = () => {
      setShow(window.scrollY > 24);

      // Determine active section based on scroll position on home page
      const projectsEl = document.getElementById("projects");
      const skillsEl = document.getElementById("skills");
      const scrollPos = window.scrollY + 200;

      if (skillsEl && scrollPos >= skillsEl.offsetTop) {
        setActiveSection("skills");
      } else if (projectsEl && scrollPos >= projectsEl.offsetTop) {
        setActiveSection("projects");
      } else {
        setActiveSection("");
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isJourneyPage, isProjectsPage]);

  return (
    <nav className={`nav${show ? " show" : ""}`} aria-label="Main navigation">
      <Link href="/" className="logo">
        abdul<i>.</i>manan
      </Link>
      <Link
        href="/#projects"
        className={
          isProjectsPage || (isHomePage && activeSection === "projects")
            ? "active"
            : ""
        }
      >
        Projects
      </Link>
      <Link
        href="/#skills"
        className={isHomePage && activeSection === "skills" ? "active" : ""}
      >
        Skills
      </Link>
      <Link
        href="/journey"
        className={isJourneyPage ? "active" : ""}
      >
        Journey
      </Link>
      <a className="cta" href="mailto:manan12345ch@gmail.com">
        Hire me
      </a>
      <ThemeSwitcher />
    </nav>
  );
}
