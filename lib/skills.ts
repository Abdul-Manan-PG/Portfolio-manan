import type { IconKey } from "@/lib/skill-icons";

export type Group = "language" | "backend" | "data" | "frontend" | "cloud";
export type Skill = { name: string; icon: IconKey; color: string; group: Group };

export const SKILLS: Skill[] = [
  // languages
  { name: "C++", icon: "cplusplus", color: "#4fa3ff", group: "language" },
  { name: "C#", icon: "csharp", color: "#b57ad6", group: "language" },
  { name: "Python", icon: "python", color: "#ffd43b", group: "language" },
  { name: "JavaScript", icon: "javascript", color: "#f7df1e", group: "language" },
  { name: "TypeScript", icon: "typescript", color: "#5b9be6", group: "language" },
  { name: "Assembly", icon: "assembly", color: "#9aa0b8", group: "language" },
  // backend and realtime
  { name: ".NET", icon: "dotnet", color: "#8b6cf0", group: "backend" },
  { name: "Node.js", icon: "node", color: "#6cc24a", group: "backend" },
  { name: "Express", icon: "express", color: "#ECE6D8", group: "backend" },
  { name: "Flask", icon: "flask", color: "#d1d5db", group: "backend" },
  { name: "Crow", icon: "crow", color: "#ff7a45", group: "backend" },
  { name: "Socket.IO", icon: "socketio", color: "#ECE6D8", group: "backend" },
  // data: SQL and NoSQL
  { name: "PostgreSQL", icon: "postgresql", color: "#5b8def", group: "data" },
  { name: "SQLite", icon: "sqlite", color: "#44a3db", group: "data" },
  { name: "MongoDB", icon: "mongodb", color: "#47c26b", group: "data" },
  { name: "Redis", icon: "redis", color: "#ff4438", group: "data" },
  // frontend and mobile
  { name: "React", icon: "react", color: "#61dafb", group: "frontend" },
  { name: "Next.js", icon: "nextjs", color: "#ECE6D8", group: "frontend" },
  { name: "Flutter", icon: "flutter", color: "#54c5f8", group: "frontend" },
  { name: "HTML5", icon: "html5", color: "#ff6a3d", group: "frontend" },
  { name: "CSS3", icon: "css3", color: "#3aa0ff", group: "frontend" },
  // cloud and DevOps
  { name: "Azure", icon: "azure", color: "#2b9cf2", group: "cloud" },
  { name: "AWS", icon: "aws", color: "#ECE6D8", group: "cloud" },
  { name: "Docker", icon: "docker", color: "#2496ed", group: "cloud" },
  { name: "Linux", icon: "linux", color: "#fcc624", group: "cloud" },
  { name: "Nginx", icon: "nginx", color: "#1fbf6a", group: "cloud" },
  { name: "GitHub Actions", icon: "githubactions", color: "#2088ff", group: "cloud" },
  { name: "VPS", icon: "vps", color: "#b9c0d6", group: "cloud" },
  { name: "Git", icon: "git", color: "#ff5a3c", group: "cloud" },
];
