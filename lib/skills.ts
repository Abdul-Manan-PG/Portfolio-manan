import type { IconKey } from "@/lib/skill-icons";

export type Group = "language" | "backend" | "data" | "frontend" | "cloud";
export type Skill = {
  name: string;
  icon: IconKey;
  color: string;
  group: Group;
  evidence?: string;
};

export const SKILLS: Skill[] = [
  // languages
  {
    name: "C++",
    icon: "cplusplus",
    color: "#4fa3ff",
    group: "language",
    evidence: "Pharmacy system, E-voting system, FastGo",
  },
  {
    name: "C#",
    icon: "csharp",
    color: "#b57ad6",
    group: "language",
    evidence: ".NET backend for the university attendance system",
  },
  {
    name: "Python",
    icon: "python",
    color: "#ffd43b",
    group: "language",
    evidence: "Guessing game, ChatGo, AI projects, DoS and DDoS firewall",
  },
  {
    name: "JavaScript",
    icon: "javascript",
    color: "#f7df1e",
    group: "language",
    evidence: "Calculator, FastGo dashboard, MessPro",
  },
  {
    name: "TypeScript",
    icon: "typescript",
    color: "#5b9be6",
    group: "language",
    evidence: "MessPro frontend",
  },
  {
    name: "Assembly",
    icon: "assembly",
    color: "#9aa0b8",
    group: "language",
    evidence: "Snake game",
  },

  // backend and realtime
  {
    name: ".NET",
    icon: "dotnet",
    color: "#8b6cf0",
    group: "backend",
    evidence: "University attendance system and enterprise development",
  },
  {
    name: "Node.js",
    icon: "node",
    color: "#6cc24a",
    group: "backend",
    evidence: "MERN and PERN projects, MessPro",
  },
  {
    name: "Express",
    icon: "express",
    color: "#ECE6D8",
    group: "backend",
    evidence: "Service APIs, PERN security projects, MessPro backend",
  },
  {
    name: "Flask",
    icon: "flask",
    color: "#d1d5db",
    group: "backend",
    evidence: "ChatGo",
  },
  {
    name: "Crow",
    icon: "crow",
    color: "#ff7a45",
    group: "backend",
    evidence: "FastGo REST API",
  },
  {
    name: "Socket.IO",
    icon: "socketio",
    color: "#ECE6D8",
    group: "backend",
    evidence: "ChatGo real-time messaging. WebSockets are also used in MessPro",
  },

  // data: SQL and NoSQL
  {
    name: "PostgreSQL",
    icon: "postgresql",
    color: "#5b8def",
    group: "data",
    evidence: "AI puzzle solver, AI parking system, PERN security projects",
  },
  {
    name: "SQL Server",
    icon: "database",
    color: "#e65245",
    group: "data",
    evidence: "E-voting system, Game store web platform, Enterprise database design",
  },
  {
    name: "SQLite",
    icon: "sqlite",
    color: "#44a3db",
    group: "data",
    evidence: "FastGo logistics simulation engine",
  },
  {
    name: "MongoDB",
    icon: "mongodb",
    color: "#47c26b",
    group: "data",
    evidence: "MessPro and MERN practice",
  },
  {
    name: "Redis",
    icon: "redis",
    color: "#ff4438",
    group: "data",
    evidence: "MessPro",
  },

  // frontend and mobile
  {
    name: "React",
    icon: "react",
    color: "#61dafb",
    group: "frontend",
    evidence: "E-voting system, Game store, FastGo frontend, PERN security projects, MessPro",
  },
  {
    name: "Next.js",
    icon: "nextjs",
    color: "#000000",
    group: "frontend",
    evidence: "AI puzzle solver and AI parking system",
  },
  {
    name: "Flutter",
    icon: "flutter",
    color: "#54c5f8",
    group: "frontend",
    evidence: "AutoSMS and the university attendance app",
  },
  {
    name: "Tailwind CSS",
    icon: "tailwind",
    color: "#06B6D4",
    group: "frontend",
    evidence: "Game store and MessPro",
  },
  {
    name: "HTML5",
    icon: "html5",
    color: "#ff6a3d",
    group: "frontend",
    evidence: "Where the journey began",
  },
  {
    name: "CSS3",
    icon: "css3",
    color: "#3aa0ff",
    group: "frontend",
    evidence: "Where the journey began",
  },

  // cloud and DevOps
  {
    name: "Azure",
    icon: "azure",
    color: "#2b9cf2",
    group: "cloud",
    evidence: "Deployed some university projects, since taken down",
  },
  {
    name: "AWS",
    icon: "aws",
    color: "#ECE6D8",
    group: "cloud",
    evidence: "MessPro on EC2",
  },
  {
    name: "Docker",
    icon: "docker",
    color: "#2496ed",
    group: "cloud",
    evidence: "Deployed some university projects, since taken down",
  },
  {
    name: "Linux",
    icon: "linux",
    color: "#fcc624",
    group: "cloud",
    evidence: "Testing and attack simulations for the security project",
  },
  {
    name: "Nginx",
    icon: "nginx",
    color: "#1fbf6a",
    group: "cloud",
    evidence: "MessPro load balancing",
  },
  {
    name: "GitHub Actions",
    icon: "githubactions",
    color: "#2088ff",
    group: "cloud",
    evidence: "Part of the whole journey",
  },
  {
    name: "VPS",
    icon: "vps",
    color: "#b9c0d6",
    group: "cloud",
    evidence: "Deployed some university projects, since taken down",
  },
  {
    name: "Git",
    icon: "git",
    color: "#ff5a3c",
    group: "cloud",
    evidence: "Part of the whole journey",
  },
];
