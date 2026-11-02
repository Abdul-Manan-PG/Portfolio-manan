"use client";

import React, { createContext, useContext, useState, useMemo, useCallback } from "react";
import { SKILLS, Skill } from "@/lib/skills";
import { PROJECTS, Project } from "@/lib/projects";
import type { IconKey } from "@/lib/skill-icons";

interface SkillsContextValue {
  hoveredSkill: string | null;
  selectedSkill: string | null;
  hoveredProject: string | null;
  activeSkill: string | null;
  setHoveredSkill: (skillName: string | null) => void;
  setSelectedSkill: (skillName: string | null) => void;
  toggleSelectedSkill: (skillName: string) => void;
  setHoveredProject: (projectId: string | null) => void;
  clearSelection: () => void;
  // Matching helpers
  isSkillActiveInProjects: (skillIcon: IconKey) => boolean;
  isProjectMatchedByActiveSkill: (project: Project) => boolean;
  isSkillHighlightedByHoveredProject: (skillIcon: IconKey) => boolean;
  readoutText: string;
}

const SkillsContext = createContext<SkillsContextValue | null>(null);

export function SkillsProvider({ children }: { children: React.ReactNode }) {
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [hoveredProject, setHoveredProject] = useState<string | null>(null);

  const activeSkill = selectedSkill ?? hoveredSkill;

  const toggleSelectedSkill = useCallback((name: string) => {
    setSelectedSkill((prev) => (prev === name ? null : name));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedSkill(null);
    setHoveredSkill(null);
  }, []);

  // Map each skill name to skill object
  const skillMap = useMemo(() => {
    const map = new Map<string, Skill>();
    for (const s of SKILLS) {
      map.set(s.name, s);
    }
    return map;
  }, []);

  // Map each project to its stack set
  const projectStacks = useMemo(() => {
    const map = new Map<string, Set<IconKey>>();
    for (const p of PROJECTS) {
      map.set(p.id, new Set(p.stack));
    }
    return map;
  }, []);

  // Check if an icon belongs to projects matching active skill
  const isSkillActiveInProjects = useCallback(
    (skillIcon: IconKey): boolean => {
      if (!activeSkill) return false;
      const targetSkill = skillMap.get(activeSkill);
      if (!targetSkill) return false;
      return targetSkill.icon === skillIcon;
    },
    [activeSkill, skillMap]
  );

  // Check if project matches active skill
  const isProjectMatchedByActiveSkill = useCallback(
    (project: Project): boolean => {
      if (!activeSkill) return true; // If no skill active, all full strength
      const targetSkill = skillMap.get(activeSkill);
      if (!targetSkill) return true;
      return project.stack.includes(targetSkill.icon);
    },
    [activeSkill, skillMap]
  );

  // Check if skill is highlighted when hovering a project
  const isSkillHighlightedByHoveredProject = useCallback(
    (skillIcon: IconKey): boolean => {
      if (!hoveredProject) return false;
      const stack = projectStacks.get(hoveredProject);
      return stack ? stack.has(skillIcon) : false;
    },
    [hoveredProject, projectStacks]
  );

  // Readout text below the index
  const readoutText = useMemo(() => {
    if (!activeSkill) {
      return "Select or hover a technology to view project integrations.";
    }

    const target = skillMap.get(activeSkill);
    if (!target) return "";

    const matchedProjects = PROJECTS.filter((p) => p.stack.includes(target.icon));
    if (matchedProjects.length === 0) {
      return `Not part of these three projects yet.`;
    }

    const names = matchedProjects.map((p) => p.name).join(", ");
    const countStr = `Used in ${matchedProjects.length} of 3 projects: ${names}`;
    if (target.evidence) {
      return `${countStr} — ${target.evidence}.`;
    }
    return `${countStr}.`;
  }, [activeSkill, skillMap]);

  const value = useMemo<SkillsContextValue>(
    () => ({
      hoveredSkill,
      selectedSkill,
      hoveredProject,
      activeSkill,
      setHoveredSkill,
      setSelectedSkill,
      toggleSelectedSkill,
      setHoveredProject,
      clearSelection,
      isSkillActiveInProjects,
      isProjectMatchedByActiveSkill,
      isSkillHighlightedByHoveredProject,
      readoutText,
    }),
    [
      hoveredSkill,
      selectedSkill,
      hoveredProject,
      activeSkill,
      toggleSelectedSkill,
      clearSelection,
      isSkillActiveInProjects,
      isProjectMatchedByActiveSkill,
      isSkillHighlightedByHoveredProject,
      readoutText,
    ]
  );

  return <SkillsContext.Provider value={value}>{children}</SkillsContext.Provider>;
}

export function useSkills(): SkillsContextValue {
  const ctx = useContext(SkillsContext);
  if (!ctx) {
    throw new Error("useSkills must be used within a SkillsProvider");
  }
  return ctx;
}

