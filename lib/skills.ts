import { IconType } from "react-icons";
import {
  SiCplusplus,
  SiPython,
  SiJavascript,
  SiReact,
  SiNodedotjs,
  SiExpress,
  SiMongodb,
  SiFlask,
  SiGit,
  SiFigma,
  SiHtml5,
  SiSqlite,
  SiDocker,
  SiVercel,
  SiGithub,
  SiPostgresql,
  SiNextdotjs,
  SiDotnet,
} from "react-icons/si";
import {
  TbBrandReactNative,
  TbSql,
  TbBinaryTree,
  TbCpu,
  TbApi,
  TbNetwork,
  TbPlugConnected,
  TbBrandCss3,
  TbBrandCSharp,
} from "react-icons/tb";
import {
  HiOutlineCpuChip,
  HiOutlineServer,
  HiOutlineCloud,
  HiOutlineCube,
  HiOutlineSquare3Stack3D,
  HiOutlineArrowsPointingOut,
  HiOutlineBolt,
  HiOutlineArrowPath,
  HiOutlineSquares2X2,
  HiOutlineDevicePhoneMobile,
  HiOutlineCodeBracket,
} from "react-icons/hi2";
import { FaAws } from "react-icons/fa";
import { VscAzure } from "react-icons/vsc";

export interface Skill {
  id: string;
  name: string;
  icon: IconType;
  position: {
    x: number; // percentage of hero width (0-100)
    y: number; // percentage of hero height (0-100)
  };
  size: "sm" | "md" | "lg";
  rotation: number; // degrees of rotation
  accentColor: string;
}

export const skills: Skill[] = [
  // Preserved for backwards compatibility
  {
    id: "cpp",
    name: "C++",
    icon: SiCplusplus,
    position: { x: 6, y: 16 },
    size: "md",
    rotation: -5,
    accentColor: "#3b82f6",
  },
  {
    id: "python",
    name: "Python",
    icon: SiPython,
    position: { x: 18, y: 22 },
    size: "lg",
    rotation: 4,
    accentColor: "#38bdf8",
  },
  {
    id: "dsa",
    name: "DSA",
    icon: TbBinaryTree,
    position: { x: 5, y: 35 },
    size: "md",
    rotation: -4,
    accentColor: "#ec4899",
  },
  {
    id: "javascript",
    name: "JavaScript",
    icon: SiJavascript,
    position: { x: 17, y: 44 },
    size: "lg",
    rotation: 6,
    accentColor: "#facc15",
  },
  {
    id: "react",
    name: "React",
    icon: SiReact,
    position: { x: 6, y: 56 },
    size: "lg",
    rotation: -5,
    accentColor: "#61dafb",
  },
  {
    id: "react-native",
    name: "React Native",
    icon: TbBrandReactNative,
    position: { x: 18, y: 66 },
    size: "md",
    rotation: 5,
    accentColor: "#38bdf8",
  },
  {
    id: "git",
    name: "Git",
    icon: SiGit,
    position: { x: 7, y: 78 },
    size: "sm",
    rotation: -7,
    accentColor: "#f97316",
  },
  {
    id: "system-design",
    name: "System Design",
    icon: HiOutlineCpuChip,
    position: { x: 75, y: 15 },
    size: "lg",
    rotation: 5,
    accentColor: "#a855f7",
  },
  {
    id: "nodejs",
    name: "Node.js",
    icon: SiNodedotjs,
    position: { x: 85, y: 24 },
    size: "lg",
    rotation: -6,
    accentColor: "#4ade80",
  },
  {
    id: "express",
    name: "Express.js",
    icon: SiExpress,
    position: { x: 72, y: 36 },
    size: "md",
    rotation: 4,
    accentColor: "#e2e8f0",
  },
  {
    id: "mongodb",
    name: "MongoDB",
    icon: SiMongodb,
    position: { x: 84, y: 47 },
    size: "lg",
    rotation: -5,
    accentColor: "#22c55e",
  },
  {
    id: "sql",
    name: "SQL",
    icon: TbSql,
    position: { x: 71, y: 58 },
    size: "md",
    rotation: 6,
    accentColor: "#38bdf8",
  },
  {
    id: "flask",
    name: "Flask",
    icon: SiFlask,
    position: { x: 85, y: 68 },
    size: "sm",
    rotation: -5,
    accentColor: "#cbd5e1",
  },
  {
    id: "ui-ux",
    name: "UI/UX",
    icon: SiFigma,
    position: { x: 74, y: 79 },
    size: "md",
    rotation: 5,
    accentColor: "#f43f5e",
  },
];

// =================================================================
// Expanded 3D Tech Cosmos Inventory (40 Skills across 3 Rings)
// =================================================================
export interface OrbitingSkill {
  id: string;
  name: string;
  ring: "inner" | "mid" | "outer";
  initialAngle: number; // in radians from 0 to 2*PI
  category: string;
  icon: IconType;
  color: string;
}

// -----------------------------------------------------------------
// Helper to calculate equidistant angles per ring
// -----------------------------------------------------------------
const makeInner = (
  id: string,
  name: string,
  index: number,
  category: string,
  icon: IconType,
  color: string
): OrbitingSkill => ({
  id,
  name,
  ring: "inner",
  initialAngle: index * ((2 * Math.PI) / 11),
  category,
  icon,
  color,
});

const makeMid = (
  id: string,
  name: string,
  index: number,
  category: string,
  icon: IconType,
  color: string
): OrbitingSkill => ({
  id,
  name,
  ring: "mid",
  initialAngle: index * ((2 * Math.PI) / 14),
  category,
  icon,
  color,
});

const makeOuter = (
  id: string,
  name: string,
  index: number,
  category: string,
  icon: IconType,
  color: string
): OrbitingSkill => ({
  id,
  name,
  ring: "outer",
  initialAngle: index * ((2 * Math.PI) / 15),
  category,
  icon,
  color,
});

export const ORBITING_SKILLS: OrbitingSkill[] = [
  // -------------------------------------------------------------
  // RING 1: INNER (11 skills, rx: 360px, ry: 120px)
  // -------------------------------------------------------------
  makeInner("orb-cpp", "C++", 0, "Languages", SiCplusplus, "#3b82f6"),
  makeInner("orb-react", "React", 1, "Frontend", SiReact, "#61dafb"),
  makeInner("orb-python", "Python", 2, "Languages", SiPython, "#38bdf8"),
  makeInner("orb-nodejs", "Node.js", 3, "Backend", SiNodedotjs, "#4ade80"),
  makeInner("orb-dsa", "DSA", 4, "Core Systems", TbBinaryTree, "#ec4899"),
  makeInner("orb-js", "JavaScript", 5, "Languages", SiJavascript, "#facc15"),
  makeInner("orb-sql", "SQL", 6, "Languages", TbSql, "#38bdf8"),
  makeInner("orb-docker", "Docker", 7, "Infrastructure", SiDocker, "#38bdf8"),
  makeInner("orb-git", "Git", 8, "Tools", SiGit, "#f97316"),
  makeInner("orb-express", "Express.js", 9, "Backend", SiExpress, "#e2e8f0"),
  makeInner("orb-oop", "OOP", 10, "Core Systems", HiOutlineCube, "#a855f7"),

  // -------------------------------------------------------------
  // RING 2: MID (14 skills, rx: 580px, ry: 190px, opposite tilt)
  // -------------------------------------------------------------
  makeMid("orb-mongodb", "MongoDB", 0, "Databases", SiMongodb, "#22c55e"),
  makeMid("orb-flask", "Flask", 1, "Backend", SiFlask, "#cbd5e1"),
  makeMid("orb-rn", "React Native", 2, "Frontend", TbBrandReactNative, "#38bdf8"),
  makeMid("orb-rest", "REST APIs", 3, "Core Systems", TbApi, "#38bdf8"),
  makeMid("orb-sysdes", "System Design", 4, "Core Systems", HiOutlineSquare3Stack3D, "#a855f7"),
  makeMid("orb-mern", "MERN Stack", 5, "Backend", SiReact, "#61dafb"),
  makeMid("orb-crow", "Crow C++", 6, "Backend", SiCplusplus, "#3b82f6"),
  makeMid("orb-ws", "WebSockets", 7, "Core Systems", TbPlugConnected, "#fbbf24"),
  makeMid("orb-sqlite", "SQLite", 8, "Databases", SiSqlite, "#60a5fa"),
  makeMid("orb-html5", "HTML5", 9, "Languages", SiHtml5, "#f97316"),
  makeMid("orb-css3", "CSS3", 10, "Languages", TbBrandCss3, "#38bdf8"),
  makeMid("orb-uiux", "UI/UX Design", 11, "Design", SiFigma, "#f43f5e"),
  makeMid("orb-asm", "Assembly", 12, "Languages", TbCpu, "#c084fc"),
  makeMid("orb-threads", "Multi-threading", 13, "Core Systems", HiOutlineCpuChip, "#38bdf8"),

  // -------------------------------------------------------------
  // RING 3: OUTER / DEEP SPACE (15 skills, rx: 820px, ry: 270px)
  // -------------------------------------------------------------
  makeOuter("orb-aws", "AWS", 0, "Infrastructure", FaAws, "#f59e0b"),
  makeOuter("orb-azure", "Azure", 1, "Infrastructure", VscAzure, "#38bdf8"),
  makeOuter("orb-azuresql", "Azure SQL", 2, "Databases", SiPostgresql, "#60a5fa"),
  makeOuter("orb-vps", "VPS Hosting", 3, "Infrastructure", HiOutlineServer, "#a855f7"),
  makeOuter("orb-cloud", "Cloud Deployment", 4, "Infrastructure", HiOutlineCloud, "#38bdf8"),
  makeOuter("orb-devops", "DevOps", 5, "Infrastructure", HiOutlineArrowPath, "#10b981"),
  makeOuter("orb-vercel", "Vercel", 6, "Infrastructure", SiVercel, "#ffffff"),
  makeOuter("orb-github", "GitHub", 7, "Tools", SiGithub, "#e2e8f0"),
  makeOuter("orb-agile", "Agile/Scrum", 8, "Tools", HiOutlineSquares2X2, "#fbbf24"),
  makeOuter("orb-sysarch", "System Architecture", 9, "Infrastructure", HiOutlineCpuChip, "#a855f7"),
  makeOuter("orb-loadbal", "Load Balancers", 10, "Core Systems", TbNetwork, "#38bdf8"),
  makeOuter("orb-horizscale", "Horizontal Scaling", 11, "Core Systems", HiOutlineArrowsPointingOut, "#4ade80"),
  makeOuter("orb-apiarch", "API Architecture", 12, "Core Systems", HiOutlineBolt, "#f59e0b"),
  makeOuter("orb-dom", "DOM Manipulation", 13, "Frontend", HiOutlineCodeBracket, "#facc15"),
  makeOuter("orb-responsive", "Responsive Design", 14, "Frontend", HiOutlineDevicePhoneMobile, "#38bdf8"),
];

// =================================================================
// 4-Row Curved 3D Continuous Skill Streams
// =================================================================
export interface StreamSkill {
  id: string;
  name: string;
  icon: IconType;
  color: string;
}

// Stream 1 (Randomized stack & length): React, Multi-threading, Python, Docker, C#, Load Balancers, MongoDB, Git, Responsive Design
export const STREAM_1: StreamSkill[] = [
  { id: "s1-react", name: "React", icon: SiReact, color: "#61dafb" },
  { id: "s1-multithreading", name: "Multi-threading", icon: HiOutlineCpuChip, color: "#38bdf8" },
  { id: "s1-python", name: "Python", icon: SiPython, color: "#38bdf8" },
  { id: "s1-docker", name: "Docker", icon: SiDocker, color: "#38bdf8" },
  { id: "s1-csharp", name: "C#", icon: TbBrandCSharp, color: "#a855f7" },
  { id: "s1-loadbalancers", name: "Load Balancers", icon: TbNetwork, color: "#38bdf8" },
  { id: "s1-mongodb", name: "MongoDB", icon: SiMongodb, color: "#22c55e" },
  { id: "s1-git", name: "Git", icon: SiGit, color: "#f97316" },
  { id: "s1-responsive", name: "Responsive Design", icon: HiOutlineDevicePhoneMobile, color: "#38bdf8" },
];

// Stream 2 (Randomized stack & length): C++, DOM Manipulation, Node.js, AWS, System Design, SQL, Next.js, WebSockets, Assembly
export const STREAM_2: StreamSkill[] = [
  { id: "s2-cpp", name: "C++", icon: SiCplusplus, color: "#3b82f6" },
  { id: "s2-dom", name: "DOM Manipulation", icon: HiOutlineCodeBracket, color: "#facc15" },
  { id: "s2-nodejs", name: "Node.js", icon: SiNodedotjs, color: "#4ade80" },
  { id: "s2-aws", name: "AWS", icon: FaAws, color: "#f59e0b" },
  { id: "s2-systemdesign", name: "System Design", icon: HiOutlineSquare3Stack3D, color: "#a855f7" },
  { id: "s2-sql", name: "SQL", icon: TbSql, color: "#38bdf8" },
  { id: "s2-nextjs", name: "Next.js", icon: SiNextdotjs, color: "#ffffff" },
  { id: "s2-websockets", name: "WebSockets", icon: TbPlugConnected, color: "#fbbf24" },
  { id: "s2-assembly", name: "Assembly", icon: TbCpu, color: "#c084fc" },
];

// Stream 3 (Randomized stack & length): .NET, React Native, Flask, REST APIs, Azure, UI/UX Design, Crow C++, DSA, Azure SQL
export const STREAM_3: StreamSkill[] = [
  { id: "s3-dotnet", name: ".NET", icon: SiDotnet, color: "#818cf8" },
  { id: "s3-reactnative", name: "React Native", icon: TbBrandReactNative, color: "#38bdf8" },
  { id: "s3-flask", name: "Flask", icon: SiFlask, color: "#cbd5e1" },
  { id: "s3-rest", name: "REST APIs", icon: TbApi, color: "#38bdf8" },
  { id: "s3-azure", name: "Azure", icon: VscAzure, color: "#38bdf8" },
  { id: "s3-uiux", name: "UI/UX Design", icon: SiFigma, color: "#f43f5e" },
  { id: "s3-crow", name: "Crow C++", icon: SiCplusplus, color: "#3b82f6" },
  { id: "s3-dsa", name: "DSA", icon: TbBinaryTree, color: "#ec4899" },
  { id: "s3-azuresql", name: "Azure SQL", icon: SiPostgresql, color: "#60a5fa" },
];

// Stream 4 (Randomized stack & length): JavaScript, VPS Hosting, HTML5, MERN Stack, CSS3, DevOps, Express.js, SQLite
export const STREAM_4: StreamSkill[] = [
  { id: "s4-javascript", name: "JavaScript", icon: SiJavascript, color: "#facc15" },
  { id: "s4-vps", name: "VPS Hosting", icon: HiOutlineServer, color: "#a855f7" },
  { id: "s4-html5", name: "HTML5", icon: SiHtml5, color: "#f97316" },
  { id: "s4-mern", name: "MERN Stack", icon: SiReact, color: "#61dafb" },
  { id: "s4-css3", name: "CSS3", icon: TbBrandCss3, color: "#38bdf8" },
  { id: "s4-devops", name: "DevOps", icon: HiOutlineArrowPath, color: "#10b981" },
  { id: "s4-express", name: "Express.js", icon: SiExpress, color: "#e2e8f0" },
  { id: "s4-sqlite", name: "SQLite", icon: SiSqlite, color: "#60a5fa" },
];

export const SKILL_STREAMS = [
  { row: 1, duration: 30, baseRowY: -130, skills: STREAM_1 },
  { row: 2, duration: 22, baseRowY: -20, skills: STREAM_2 },
  { row: 3, duration: 36, baseRowY: 90, skills: STREAM_3 },
  { row: 4, duration: 26, baseRowY: 200, skills: STREAM_4 },
];
