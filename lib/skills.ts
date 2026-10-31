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
} from "react-icons/si";
import { TbBrandReactNative, TbSql, TbBinaryTree } from "react-icons/tb";
import { HiOutlineCpuChip } from "react-icons/hi2";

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
  // -------------------------------------------------------------
  // Left Cluster (7 skills, leaving center clear)
  // -------------------------------------------------------------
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

  // -------------------------------------------------------------
  // Right Cluster (7 skills, leaving center clear)
  // -------------------------------------------------------------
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
