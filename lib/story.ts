import type { IconKey } from "@/lib/skill-icons";

export type Learned = {
  label: string;
  icon?: IconKey;
};

export type Built = {
  name: string;
  note?: string;
  stack: IconKey[];
  slug?: string; // anchor on the /projects page
  github?: string; // public repository
  live?: string; // live site
  private?: boolean; // private repository: show a "Private repository" chip, no link
};

export type Chapter = {
  id: string;
  start: string;
  end?: string | "now"; // "YYYY-MM"
  commit: string;
  title: string;
  line: string;
  learned: Learned[];
  built: Built[];
  unlocks: string[]; // unlocks = SKILLS names first used here
};

const GH = "https://github.com/Abdul-Manan-PG/";

export const CHAPTERS: Chapter[] = [
  {
    id: "zero",
    start: "2024-05",
    commit: "init: pre-engineering student, no code yet",
    title: "Zero",
    line: "A pre-engineering student who knew nothing about computer science or coding.",
    learned: [],
    built: [],
    unlocks: [],
  },
  {
    id: "web",
    start: "2024-06",
    commit: "feat: html, css, javascript",
    title: "The web trio",
    line: "Started with HTML, then CSS, then JavaScript.",
    learned: [
      { label: "HTML", icon: "html5" },
      { label: "CSS", icon: "css3" },
      { label: "JavaScript", icon: "javascript" },
    ],
    built: [],
    unlocks: ["HTML5", "CSS3", "JavaScript"],
  },
  {
    id: "two-languages",
    start: "2024-09",
    end: "2025-01",
    commit: "feat: c++ and python, pointers",
    title: "Two languages at once",
    line: "Started C++ and Python side by side, got the concepts of pointers and basic coding, and built small programs.",
    learned: [
      { label: "C++", icon: "cplusplus" },
      { label: "Python", icon: "python" },
      { label: "Pointers", icon: "terminal" },
    ],
    built: [
      { name: "Calculator", stack: ["html5", "css3", "javascript"], private: true },
      { name: "Pharmacy management system", stack: ["cplusplus"], private: true },
      { name: "Number guessing game", note: "Runs in the terminal", stack: ["python"], private: true },
    ],
    unlocks: ["C++", "Python"],
  },
  {
    id: "objects-data",
    start: "2025-02",
    end: "2025-05",
    commit: "feat: oop, react, sql",
    title: "Objects, data and React",
    line: "Learned object-oriented programming, React, and database systems with SQL, plus statistics and communication skills.",
    learned: [
      { label: "Object-oriented programming" },
      { label: "React", icon: "react" },
      { label: "Database systems and SQL", icon: "database" },
      { label: "Statistics" },
      { label: "Communication skills", icon: "languages" },
    ],
    built: [
      {
        name: "E-voting system",
        note: "OOP in C++ with a SQLite database",
        stack: ["react", "cplusplus", "sqlite"],
        github: GH + "E-voting-System-Project-OOP",
      },
      {
        name: "Game store",
        note: "Python server with an SQL Server database",
        stack: ["react", "tailwind", "python", "database"],
        github: GH + "Game-Store-website",
      },
    ],
    unlocks: ["React", "SQLite", "Tailwind CSS"],
  },
  {
    id: "dsa",
    start: "2025-06",
    end: "2025-08",
    commit: "feat: data structures and algorithms",
    title: "Data structures and algorithms",
    line: "Started DSA and solved many LeetCode problems, with every solution in a GitHub repository, while practicing core React concepts.",
    learned: [
      { label: "Data structures and algorithms", icon: "binary" },
      { label: "LeetCode", icon: "leetcode" },
      { label: "React core concepts", icon: "react" },
    ],
    built: [
      {
        name: "LeetCode solutions",
        note: "Every solved problem is in the repository",
        stack: ["leetcode", "github"],
        github: GH + "Leet_Code_Problems",
      },
    ],
    unlocks: [],
  },
  {
    id: "connected",
    start: "2025-09",
    end: "2026-01",
    commit: "feat: fastgo, chatgo, networks",
    title: "Systems start to connect",
    line: "Built FastGo with DSA and C++, studied computer networks, worked on the ChatGo group project, and practiced Express service APIs and the documents behind software.",
    learned: [
      { label: "Computer networks: TCP, UDP, layered architecture", icon: "network" },
      { label: "Software engineering: documentation, wireframes, PRDs, testing, unit testing", icon: "filetext" },
      { label: "Functional English", icon: "languages" },
      { label: "Express service APIs", icon: "express" },
    ],
    built: [
      {
        name: "FastGo",
        note: "DSA, C++ and Crow, with a React frontend",
        stack: ["cplusplus", "crow", "react", "html5", "css3", "javascript"],
        slug: "fastgo",
        github: GH + "FastGo",
      },
      {
        name: "ChatGo",
        note: "Group project built on networking concepts, run across different computers",
        stack: ["python", "flask", "database", "socketio"],
        slug: "chatgo",
        github: GH + "Computer_Networks_project_chatting_application_python",
      },
    ],
    unlocks: ["Crow", "Flask", "Express", "Node.js", "Socket.IO"],
  },
  {
    id: "semester",
    start: "2026-02",
    end: "2026-05",
    commit: "feat: mern, ai, security",
    title: "The heavy semester",
    line: "Completed the MERN stack with MongoDB and advanced databases, then added AI, assembly, automata, backend engineering and information security. A very full semester.",
    learned: [
      { label: "Advanced database systems", icon: "database" },
      { label: "MongoDB", icon: "mongodb" },
      { label: "Artificial intelligence: supervised learning and other approaches", icon: "brain" },
      { label: "Computer organization and assembly: CPUs and registers", icon: "assembly" },
      { label: "Backend engineering: hardening concepts", icon: "vps" },
      { label: "Theory of automata" },
      { label: "Information security: cybersecurity, cryptography, attack prevention", icon: "shieldcheck" },
    ],
    built: [
      {
        name: "AI puzzle solver",
        note: "Solves puzzles with several AI algorithms",
        stack: ["nextjs", "python", "postgresql"],
        github: GH + "AI-Mid-Project",
      },
      {
        name: "AI-powered parking system",
        stack: ["nextjs", "python", "postgresql"],
        private: true,
      },
      {
        name: "Snake game",
        note: "Written in assembly language",
        stack: ["assembly"],
        private: true,
      },
      {
        name: "DoS and DDoS firewall",
        note: "A Python firewall inside a PERN project",
        stack: ["python", "postgresql", "express", "react", "node"],
        github: GH + "Security_Project", // CONFIRM: same repo as the hardened app?
      },
      {
        name: "Hardened PERN app",
        note: "Validation, verification, authentication, session management, SQL injection prevention and SSL, all tested with attacks from Linux",
        stack: ["postgresql", "express", "react", "node", "linux"],
        github: GH + "Security_Project",
      },
    ],
    unlocks: ["MongoDB", "PostgreSQL", "Next.js", "Assembly", "Linux"],
  },
  {
    id: "real-users",
    start: "2026-05",
    end: "2026-09",
    commit: "feat: messpro in production, autosms",
    title: "Real users",
    line: "Led the team behind MessPro, a hostel-management platform serving 600+ users in 2 hostels, and built AutoSMS, a part-time freelance Flutter app.",
    learned: [
      { label: "System architecture on AWS EC2 with Nginx load balancing", icon: "network" },
      { label: "Team leadership", icon: "users" },
    ],
    built: [
      {
        name: "MessPro",
        note: "Team Lead and system architecture. 600+ users served in 2 hostels at UET New Campus, Kala Shah Kaku. Tested to a capacity of 2000+ users. WebSockets in use",
        stack: ["react", "typescript", "tailwind", "express", "node", "mongodb", "redis", "nginx", "aws"],
        slug: "messpro",
        live: "https://messpro.duckdns.org", // CONFIRM: URL scheme
        private: true,
      },
      {
        name: "AutoSMS",
        note: "Part-time freelance app that automates SMS across different numbers for a client's agency",
        stack: ["flutter"],
        private: true,
      },
    ],
    unlocks: ["TypeScript", "Redis", "Nginx", "AWS", "Flutter"],
  },
  {
    id: "now",
    start: "2026-09",
    end: "now",
    commit: "wip: university attendance system",
    title: "Now",
    line: "Building the University of Engineering and Technology's attendance and weekly schedule system, while learning operating systems, machine learning and enterprise application development.",
    learned: [
      { label: "Operating systems", icon: "terminal" },
      { label: "Machine learning", icon: "brain" },
      {
        label: "Enterprise development: N-tier architecture, Entity Framework, injection prevention in .NET",
        icon: "dotnet",
      },
    ],
    built: [
      {
        name: "University attendance system",
        note: "QR-code attendance and teacher class sessions, plus a weekly schedule organizer. Flutter app powered by a .NET C# backend",
        stack: ["flutter", "dotnet", "csharp", "qrcode"],
        private: true,
      },
    ],
    unlocks: ["C#", ".NET"],
  },
];

/** Used all along, with no start date given. They count toward the skill total at the last chapter only. */
export const THREADS = [
  { skills: ["Git", "GitHub Actions"], note: "Part of the whole journey" },
  { skills: ["Docker", "Azure", "VPS"], note: "Used to deploy some university projects, since taken down" },
] as const;

/** Derive stable 7-char hex hash from chapter id */
export function getCommitHash(chapterId: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < chapterId.length; i++) {
    hash ^= chapterId.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, "0");
  return hex.substring(0, 7);
}

/** Calculate months since zero (2024-05) */
export function getMonthsSinceZero(chapterIndex: number): number {
  const chapter = CHAPTERS[chapterIndex];
  if (!chapter) return 0;
  if (chapter.id === "zero") return 0;

  if (chapter.end === "now" || chapter.id === "now") {
    // Current date difference to 2024-05
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const diff = (currentYear - 2024) * 12 + (currentMonth - 5);
    return Math.max(diff, 28);
  }

  const [y, m] = chapter.start.split("-").map(Number);
  return (y - 2024) * 12 + (m - 5);
}

/** Calculate cumulative skills unlocked up to chapterIndex */
export function getSkillsUnlockedCount(chapterIndex: number): number {
  if (chapterIndex < 0) return 0;
  let count = 0;
  for (let i = 0; i <= chapterIndex && i < CHAPTERS.length; i++) {
    count += CHAPTERS[i].unlocks.length;
  }
  // At the last chapter ("now"), also add THREADS skills to reach total (30)
  if (chapterIndex >= CHAPTERS.length - 1) {
    const threadCount = THREADS.reduce((acc, t) => acc + t.skills.length, 0);
    return count + threadCount;
  }
  return count;
}

/** Format YYYY-MM to MMM YYYY (e.g. "2024-06" -> "JUN 2024") */
export function formatMonthYear(ym: string): string {
  if (ym === "now") return "NOW";
  const [year, month] = ym.split("-");
  const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const mIndex = parseInt(month, 10) - 1;
  return `${monthNames[mIndex] || month} ${year}`;
}

/** Format chapter date range */
export function formatChapterDateRange(chapter: Chapter): string {
  const startStr = formatMonthYear(chapter.start);
  if (!chapter.end) return startStr;
  const endStr = formatMonthYear(chapter.end);
  return `${startStr} TO ${endStr}`;
}

export type SkillUnlockInfo = {
  chapterId: string;
  dateStr: string; // e.g. "JUN 2024" or "Throughout"
  chapterTitle: string;
};

export function getSkillUnlockInfo(skillName: string): SkillUnlockInfo {
  for (const ch of CHAPTERS) {
    if (ch.unlocks.includes(skillName)) {
      return {
        chapterId: ch.id,
        dateStr: formatMonthYear(ch.start),
        chapterTitle: ch.title,
      };
    }
  }

  for (const thread of THREADS) {
    if ((thread.skills as readonly string[]).includes(skillName)) {
      return {
        chapterId: "now",
        dateStr: "Throughout",
        chapterTitle: "Continuous journey",
      };
    }
  }

  return {
    chapterId: "zero",
    dateStr: "MAY 2024",
    chapterTitle: "Zero",
  };
}

export function getSkillBuiltProjects(skillIcon: IconKey): string[] {
  const projects = new Set<string>();
  for (const ch of CHAPTERS) {
    for (const b of ch.built) {
      if (b.stack.includes(skillIcon)) {
        projects.add(b.name);
      }
    }
  }
  return Array.from(projects);
}

