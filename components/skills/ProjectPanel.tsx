"use client";

import React from "react";
import type { Project } from "@/lib/projects";
import FastGoPanel from "./FastGoPanel";
import MessProCard from "./MessProCard";
import ChatPanel from "./ChatPanel";

interface ProjectPanelProps {
  project: Project;
}

export default function ProjectPanel({ project }: ProjectPanelProps) {
  if (project.id === "fastgo") {
    return <FastGoPanel project={project} />;
  }
  if (project.id === "messpro") {
    return <MessProCard project={project} />;
  }
  if (project.id === "chat") {
    return <ChatPanel project={project} />;
  }
  return null;
}

