"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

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

      const journeyEl = document.getElementById("journey");
      const projectsEl = document.getElementById("projects");
      const skillsEl = document.getElementById("skills");
      const scrollPos = window.scrollY + 240;

      if (skillsEl && scrollPos >= skillsEl.offsetTop) {
        setActiveSection("skills");
      } else if (projectsEl && scrollPos >= projectsEl.offsetTop) {
        setActiveSection("projects");
      } else if (journeyEl && scrollPos >= journeyEl.offsetTop) {
        setActiveSection("journey");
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
      <Link href="/" className="logo font-mono">
        abdul<i style={{ color: "var(--signal)" }}>.</i>manan
      </Link>
      <Link
        href="/#journey"
        className={
          isJourneyPage || (isHomePage && activeSection === "journey")
            ? "active"
            : ""
        }
      >
        Journey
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
        href="/journey#labs"
        className=""
      >
        Labs
      </Link>
      <a
        href="/resume.pdf"
        target="_blank"
        rel="noopener noreferrer"
        className="nav-link-resume font-mono"
        title="View Resume (PDF)"
      >
        Resume
      </a>
      <a className="cta" href="mailto:manan12345ch@gmail.com">
        Contact
      </a>
    </nav>
  );
}
