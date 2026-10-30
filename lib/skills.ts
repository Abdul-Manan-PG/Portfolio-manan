export interface Skill {
  id: string;
  name: string;
  category: "frontend" | "backend" | "animation" | "tooling";
  icon: string; // SVG path data or SVG snippet
  position: {
    x: number; // Percentage horizontal offset (0-100)
    y: number; // Percentage vertical offset (0-100)
  };
  size: "sm" | "md" | "lg";
  rotation: number; // Degrees of rotation (-20 to 20)
  accentColor: string;
}

export const skills: Skill[] = [
  {
    id: "nextjs",
    name: "Next.js",
    category: "frontend",
    icon: "M18.665 21.857 8.738 7.377h-3.4v13.246h2.518v-9.52l8.802 12.875c.677-.665 1.35-1.393 2.007-2.121zM18.646 6.377h-2.52v9.333l2.52 3.682V6.377z",
    position: { x: 12, y: 22 },
    size: "lg",
    rotation: -7,
    accentColor: "#ffffff",
  },
  {
    id: "react",
    name: "React 19",
    category: "frontend",
    icon: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm0-7c-5.52 0-10 4.48-10 10s4.48 10 10 10 10-4.48 10-10-4.48-10-10-10zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z",
    position: { x: 80, y: 18 },
    size: "lg",
    rotation: 6,
    accentColor: "#61dafb",
  },
  {
    id: "typescript",
    name: "TypeScript",
    category: "frontend",
    icon: "M3 3h18v18H3V3zm10.72 13.57c.75.43 1.62.68 2.54.68 1.95 0 2.94-.88 2.94-2.22 0-1.28-.84-1.87-2.38-2.45l-.75-.28c-1.85-.7-2.92-1.63-2.92-3.32 0-2.31 1.84-3.8 4.67-3.8 1.25 0 2.27.28 3.03.73l-.78 1.95c-.64-.37-1.42-.58-2.24-.58-1.57 0-2.52.83-2.52 1.93 0 1.15.82 1.68 2.37 2.29l.74.29c2.09.8 2.95 1.83 2.95 3.5 0 2.45-1.92 3.96-5.06 3.96-1.53 0-2.82-.37-3.66-.88l.64-1.85zM6.6 9.48v8.72h2.25V9.48H12V7.4H3.45v2.08h3.15z",
    position: { x: 18, y: 68 },
    size: "md",
    rotation: 5,
    accentColor: "#3178c6",
  },
  {
    id: "gsap",
    name: "GSAP",
    category: "animation",
    icon: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z",
    position: { x: 76, y: 72 },
    size: "lg",
    rotation: -9,
    accentColor: "#0ae448",
  },
  {
    id: "tailwind",
    name: "Tailwind v4",
    category: "frontend",
    icon: "M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.336 6.182 14.975 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.336 13.382 8.975 12 6.001 12z",
    position: { x: 30, y: 15 },
    size: "md",
    rotation: -4,
    accentColor: "#38bdf8",
  },
  {
    id: "nodejs",
    name: "Node.js",
    category: "backend",
    icon: "M12 2l9 5.2v10.4L12 23l-9-5.4V7.2L12 2zm0 3.2-6.5 3.8v7.6L12 20.4l6.5-3.8V9L12 5.2z",
    position: { x: 67, y: 44 },
    size: "md",
    rotation: 8,
    accentColor: "#68a063",
  },
  {
    id: "python",
    name: "Python",
    category: "backend",
    icon: "M12 2a5 5 0 0 0-5 5v2h5v1H5a5 5 0 0 0-5 5 5 5 0 0 0 5 5h2v-2a3 3 0 0 1 3-3h4a3 3 0 0 0 3-3V7a5 5 0 0 0-5-5zm-2 3a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm4 17a5 5 0 0 0 5-5v-2h-5v-1h7a5 5 0 0 0 5-5 5 5 0 0 0-5-5h-2v2a3 3 0 0 1-3 3h-4a3 3 0 0 0-3 3v2a5 5 0 0 0 5 5zm2-3a1 1 0 1 1 0-2 1 1 0 0 1 0 2z",
    position: { x: 8, y: 46 },
    size: "sm",
    rotation: -11,
    accentColor: "#ffde57",
  },
  {
    id: "postgres",
    name: "PostgreSQL",
    category: "backend",
    icon: "M12 3C7.03 3 3 7.03 3 12c0 3.98 2.58 7.35 6.18 8.53.45.08.62-.2.62-.43v-1.52c-2.5.54-3.03-1.21-3.03-1.21-.41-1.04-1-1.32-1-1.32-.82-.56.06-.55.06-.55.9.06 1.38.93 1.38.93.8 1.38 2.11.98 2.62.75.08-.58.31-.98.57-1.21-2-.23-4.1-1-4.1-4.46 0-.99.35-1.8 1.03-2.44-.09-.23-.45-1.15.1-2.4 0 0 .76-.24 2.49.93.72-.2 1.5-.3 2.27-.3.77 0 1.55.1 2.27.3 1.73-1.17 2.49-.93 2.49-.93.55 1.25.19 2.17.1 2.4.68.64 1.03 1.45 1.03 2.44 0 3.47-2.11 4.22-4.12 4.45.32.28.61.82.61 1.66v2.46c0 .24.16.52.63.43C18.42 19.35 21 15.98 21 12c0-4.97-4.03-9-9-9z",
    position: { x: 45, y: 82 },
    size: "sm",
    rotation: 3,
    accentColor: "#336791",
  },
];

