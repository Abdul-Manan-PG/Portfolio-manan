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
  headline?: string;
  line: string;
  story: string;
  breakthrough?: string;
  learned: Learned[];
  built: Built[];
  unlocks: string[]; // unlocks = SKILLS names first used here
};

const GH = "https://github.com/Abdul-Manan-PG/";

export const CHAPTERS: Chapter[] = [
  // 1. Zero
  {
    id: "zero",
    start: "2024-05",
    commit: "init: pre-engineering student, no code yet",
    title: "Zero",
    headline: "Pre-Engineering Student, Zero Lines of Code",
    line: "A pre-engineering student who knew nothing about computer science or coding.",
    story: "Starting with zero background in computer science, I was a pre-engineering student who had never written a single line of code or opened a terminal. There was no roadmap, only an intense curiosity about how digital systems function beneath the glass. Taking the first step was about overcoming the intimidation of an entirely unfamiliar discipline and committing to learning software engineering from the ground up.",
    breakthrough: "Every engineer begins at zero; the only difference is the willingness to embrace the learning curve.",
    learned: [],
    built: [],
    unlocks: [],
  },

  // 2. The web trio
  {
    id: "web",
    start: "2024-06",
    commit: "feat: html, css, javascript, website and internet basics",
    title: "The web trio",
    headline: "Deciphering the Web & Rendering Interfaces",
    line: "Started with website and internet fundamentals, then HTML, CSS, and JavaScript. Practiced by creating frontend clones (Netflix, Spotify, etc.) in a private web_development repository and built interactive applications.",
    story: "I began my hands-on coding journey with website and internet fundamentals, stepping through HTML5, CSS3, and vanilla JavaScript. Rather than just skimming syntax, I focused on understanding how the internet actually works—how DNS translates domain names, how HTTP request-response cycles flow, and how the browser parser converts markup into the Document Object Model (DOM). To develop intuition for layouts and responsiveness, I reverse-engineered interfaces by building pixel-perfect clones of Netflix and Spotify in a private development repository, alongside an interactive calculation engine.",
    breakthrough: "Web applications are state transformed into interactive visual structures.",
    learned: [
      { label: "Website and internet basics", icon: "network" },
      { label: "HTML5 semantic structure", icon: "html5" },
      { label: "CSS3 styling & layouts", icon: "css3" },
      { label: "JavaScript DOM manipulation", icon: "javascript" },
    ],
    built: [
      {
        name: "Calculator",
        note: "Interactive calculation engine",
        stack: ["html5", "css3", "javascript"],
        slug: "web-calculator",
        private: true,
      },
      {
        name: "Netflix & Spotify Clones",
        note: "UI clones & web practice in private web_development repo",
        stack: ["html5", "css3", "javascript"],
        slug: "web-dev-clones",
        private: true,
      },
    ],
    unlocks: ["HTML5", "CSS3", "JavaScript"],
  },

  // 3. Decision making & loops
  {
    id: "decision-loops",
    start: "2024-09",
    end: "2024-11",
    commit: "feat: decision making, conditional logic, loops",
    title: "Decision making & loops",
    headline: "Boolean Logic & Algorithmic Control Flow",
    line: "Learned core programmatic decision making, boolean logic, while/for loops, and algorithmic control flow through practical scripts in Python.",
    story: "Stepping into Python marked the transition from static layouts to real algorithmic computation. I focused deeply on programmatic decision making: boolean algebra, truth tables, complex conditional branching (if-elif-else), and looping constructs (for, while, nested iterations). Through terminal-based number guessing engines and logic scripts, I learned how to model real-world rules and control flow in software.",
    breakthrough: "Algorithms begin with decision trees: every complex system is a sequence of simple conditions executed with relentless speed.",
    learned: [
      { label: "Decision making & conditional branching", icon: "gitbranch" },
      { label: "Loops & iteration control", icon: "terminal" },
      { label: "Boolean algebra & control flow", icon: "binary" },
      { label: "Python scripting & terminal I/O", icon: "python" },
    ],
    built: [
      {
        name: "Number guessing game",
        note: "Runs in the terminal, loops & conditional decision making in Python",
        stack: ["python"],
        slug: "guessing-game",
        private: true,
      },
    ],
    unlocks: ["Python"],
  },

  // 4. Functions, pointers & memory
  {
    id: "functions-pointers",
    start: "2024-11",
    end: "2025-01",
    commit: "feat: functions, pointers, references, memory",
    title: "Functions, pointers & memory",
    headline: "Down to the Metal with C++ Memory",
    line: "Dove deep into modular functions, pointer arithmetic, memory references, and procedural program structure in C++.",
    story: "Moving to C++ brought me face-to-face with hardware memory. I dove into procedural program design, call stacks, variable scopes, and the defining concepts of systems programming: raw memory addresses, pointers, dereferencing, pointer arithmetic, and heap allocation. Applying these fundamentals, I architected a Pharmacy Management System in procedural C++, managing persistent records via binary and structured file streams.",
    breakthrough: "Understanding memory addresses demystifies computers: data isn't abstract, it lives at specific physical coordinates in RAM.",
    learned: [
      { label: "Functions & modular code design", icon: "terminal" },
      { label: "Pointers & memory addresses", icon: "cplusplus" },
      { label: "Call stack, scope & references", icon: "binary" },
      { label: "Dynamic memory allocation", icon: "terminal" },
    ],
    built: [
      {
        name: "Pharmacy management system",
        note: "Procedural C++ engine using pointers and file storage",
        stack: ["cplusplus"],
        slug: "pharmacy-management",
        private: true,
      },
    ],
    unlocks: ["C++"],
  },

  // 5. Object-Oriented Programming
  {
    id: "oop",
    start: "2025-02",
    end: "2025-03",
    commit: "feat: oop in c++, python, and javascript",
    title: "Object-Oriented Programming",
    headline: "Architectural Abstraction across C++, Python, and JS",
    line: "Mastered OOP fundamentals across C++, Python, and JavaScript: classes, encapsulation, inheritance, polymorphism, abstraction, and object-oriented design patterns.",
    story: "Object-oriented programming revolutionized how I conceptualized systems. Rather than viewing code as monolithic procedural scripts, I learned to design self-contained, cooperating entities. I mastered encapsulation, class composition, inheritance hierarchies, runtime polymorphism with virtual tables, and abstract interfaces across C++, Python, and JavaScript. I proved these principles by building a robust E-Voting System in C++ designed with strict validation and audit logging.",
    breakthrough: "Great architecture doesn't just solve problems—it hides unnecessary details behind clean, immutable contracts.",
    learned: [
      { label: "OOP in C++, Python, & JavaScript", icon: "cplusplus" },
      { label: "Classes, objects & encapsulation", icon: "binary" },
      { label: "Inheritance & polymorphism", icon: "gitbranch" },
      { label: "Abstraction & interface design", icon: "filetext" },
    ],
    built: [
      {
        name: "E-voting system",
        note: "OOP architecture in C++ with class hierarchies and audit security",
        stack: ["cplusplus"],
        slug: "e-voting-system",
        github: GH + "E-voting-System-Project-OOP",
      },
    ],
    unlocks: [],
  },

  // 6. Database Systems & SQL Server
  {
    id: "database-systems",
    start: "2025-03",
    end: "2025-04",
    commit: "feat: database systems, sql server, relational schemas",
    title: "Database systems & SQL Server",
    headline: "Relational Schemas, Normalization & ACID Guarantees",
    line: "Studied relational database systems, schema normalization (1NF–3NF), complex SQL joins, indexing, and ACID transactions in Microsoft SQL Server.",
    story: "Recognizing that persistent data is the backbone of production applications, I immersed myself in relational database management systems and Microsoft SQL Server. I mastered Entity-Relationship modeling, relational algebra, schema normalization from First to Third Normal Form (1NF–3NF), multi-table JOINs, indexing strategies, and transactional ACID guarantees. I engineered the database architecture and Python backend for a multi-category Game Store web platform.",
    breakthrough: "Code is temporary; data is forever. A well-normalized schema outlives the frameworks written to query it.",
    learned: [
      { label: "Relational database management systems", icon: "database" },
      { label: "Microsoft SQL Server & T-SQL", icon: "database" },
      { label: "Schema normalization (1NF–3NF)", icon: "filetext" },
      { label: "ACID transactions, joins & indexing", icon: "database" },
    ],
    built: [
      {
        name: "Game store backend & database",
        note: "Python server with Microsoft SQL Server relational database",
        stack: ["python", "database"],
        slug: "game-store",
        github: GH + "Game-Store-website",
      },
    ],
    unlocks: ["SQL Server"],
  },

  // 7. Component Architecture with React
  {
    id: "react-frontend",
    start: "2025-04",
    end: "2025-05",
    commit: "feat: react, component architecture, hooks",
    title: "Component architecture with React",
    headline: "Reactive State, Virtual DOM & Tailwind Styling",
    line: "Mastered modern frontend engineering with React: component composition, hooks, state management, props drilling elimination, virtual DOM, and Tailwind CSS.",
    story: "I embraced modern frontend engineering by mastering React and component-driven architecture. I learned how the Virtual DOM minimizes layout thrashing, how unidirectional data flow maintains predictable state, and how React hooks (useState, useEffect, custom hooks) separate business logic from UI rendering. Combining this with Tailwind CSS utility classes, I built the responsive frontend for the Game Store, creating fluid, animated user experiences.",
    breakthrough: "Component thinking transforms UI from chaotic HTML pages into predictable, reusable design systems.",
    learned: [
      { label: "React component architecture", icon: "react" },
      { label: "Hooks: useState, useEffect, custom hooks", icon: "react" },
      { label: "State management & Virtual DOM", icon: "binary" },
      { label: "Tailwind CSS utility styling", icon: "tailwind" },
    ],
    built: [
      {
        name: "Game store website frontend",
        note: "Interactive web platform built with React and Tailwind CSS",
        stack: ["react", "tailwind", "javascript"],
        slug: "game-store",
        github: GH + "Game-Store-website",
      },
    ],
    unlocks: ["React", "Tailwind CSS"],
  },

  // 8. Data structures and algorithms
  {
    id: "dsa",
    start: "2025-06",
    end: "2025-08",
    commit: "feat: dsa, linked lists, stacks, vectors, trees, graphs",
    title: "Data structures and algorithms",
    headline: "The Algorithmic Summer: Grinding Core Computer Science",
    line: "Studied core DSA concepts without building end-user applications: linked lists, stacks, vectors/dynamic arrays, hash tables, trees, and graphs. Solved numerous algorithmic LeetCode problems gathered in a dedicated GitHub repository.",
    story: "For an entire summer, I set aside application building to focus exclusively on foundational computer science. I implemented core data structures from scratch: singly and doubly linked lists, stacks, circular queues, dynamic vectors, hash tables with collision handling, binary search trees, and graphs. I practiced algorithm paradigms—recursion, divide-and-conquer, greedy heuristics, BFS, and DFS—solving dozens of algorithmic LeetCode problems and documenting every tested solution in a public GitHub repository.",
    breakthrough: "Data structures shape algorithms; choosing the right memory layout makes complex problems trivially fast.",
    learned: [
      { label: "Linked lists (singly & doubly)", icon: "binary" },
      { label: "Stacks & queues", icon: "binary" },
      { label: "Vectors & dynamic arrays", icon: "cplusplus" },
      { label: "Hash tables & collision resolution", icon: "database" },
      { label: "Trees & binary search trees", icon: "gitbranch" },
      { label: "Graphs & traversals (BFS / DFS)", icon: "network" },
      { label: "LeetCode algorithmic problem solving", icon: "leetcode" },
    ],
    built: [
      {
        name: "LeetCode solutions",
        note: "Every solved problem gathered in repository (focused purely on DSA mastery, no end-user apps)",
        stack: ["leetcode", "github"],
        slug: "leetcode-solutions",
        github: GH + "Leet_Code_Problems",
      },
    ],
    unlocks: [],
  },

  // 9. ChatGo & Computer Networks
  {
    id: "chatgo-networks",
    start: "2025-09",
    end: "2026-01",
    commit: "feat: chatgo, computer networks, socket programming",
    title: "ChatGo & Computer Networks",
    headline: "Socket Protocols & Multi-Machine Real-Time Networking",
    line: "Explored computer networking fundamentals from first principles: TCP/UDP protocols, socket programming, client-server models, and built ChatGo as a multi-device networked communication platform.",
    story: "Studying computer networking fundamentals demystified the protocols that power the global web: TCP reliable handshakes, UDP datagrams, subnetting, and socket programming. Working on ChatGo as a collaborative team project, we built a socket-driven communication system in Python using Flask and Socket.IO. We successfully deployed and tested the application across separate physical laptops on local networks, routing real-time messages and media packets.",
    breakthrough: "The internet is not a black box—it is an intricate web of state machines agreeing on packet structures over lossy wires.",
    learned: [
      { label: "Computer networks: TCP/IP & UDP", icon: "network" },
      { label: "Socket programming & real-time events", icon: "socketio" },
      { label: "Client-server network architecture", icon: "network" },
      { label: "Flask & Socket.IO communication", icon: "flask" },
    ],
    built: [
      {
        name: "ChatGo",
        note: "Group project built on networking concepts, tested across different physical computers",
        stack: ["python", "flask", "database", "socketio"],
        slug: "chatgo",
        github: GH + "Computer_Networks_project_chatting_application_python",
      },
    ],
    unlocks: ["Flask", "Socket.IO"],
  },

  // 10. FastGo & Algorithmic Systems
  {
    id: "fastgo-dsa",
    start: "2025-09",
    end: "2026-01",
    commit: "feat: fastgo, custom dsa, routing, crow c++",
    title: "FastGo & Algorithmic Systems",
    headline: "Bare-Metal Algorithms: Zero STL, Dijkstra Routing & Crow C++",
    line: "Applied advanced DSA to real-time systems: stacks, queues, priority max-heaps, and hash tables written from scratch with zero STL, powering FastGo's dynamic shortest-path delivery engine.",
    story: "With FastGo, I bridged low-level algorithmic mastery with live web applications. To achieve maximum throughput, I banned the C++ Standard Template Library, writing custom priority max-heaps, quadratic probing hash tables, and dynamic Dijkstra graph routing entirely from scratch. I wrapped this high-performance core in a Crow C++ microservice REST API, connected it to an interactive React visualizer, and simulated campus delivery routing around real-time simulated obstacles.",
    breakthrough: "When standard libraries become a crutch, building custom memory allocations unlocks true hardware performance.",
    learned: [
      { label: "Advanced stacks & priority max-heaps", icon: "binary" },
      { label: "Custom non-STL hash tables", icon: "binary" },
      { label: "Dijkstra graph shortest-path routing", icon: "network" },
      { label: "Crow C++ REST API microservices", icon: "crow" },
      { label: "Express service APIs & documentation", icon: "express" },
    ],
    built: [
      {
        name: "FastGo",
        note: "DSA, C++ and Crow, with a React frontend",
        stack: ["cplusplus", "crow", "react", "html5", "css3", "javascript"],
        slug: "fastgo",
        github: GH + "FastGo",
      },
    ],
    unlocks: ["Crow", "Express", "Node.js", "SQLite"],
  },

  // 11. Assembly & Computer Organization (Snake Game)
  {
    id: "assembly-snake",
    start: "2026-02",
    end: "2026-03",
    commit: "feat: assembly, cpu registers, snake game",
    title: "Assembly & Computer Organization",
    headline: "Bare Silicon: CPU Registers, Interrupts & Raw Assembly",
    line: "Studied computer organization, x86 assembly language, CPU registers, interrupts, and memory addresses. Built a classic Snake game written entirely in raw assembly.",
    story: "I ventured into the lowest layer of software execution: x86 assembly language and computer organization. I studied how silicon CPUs execute instructions using general-purpose registers (EAX, EBX, ECX, EDX), the instruction pointer, stack frame management, and BIOS hardware interrupts. To master low-level interaction, I programmed an entire Snake Game from scratch in raw assembly, writing directly to memory-mapped video buffers.",
    breakthrough: "High-level abstractions are human conveniences; at the silicon level, all computing is arithmetic and register jumps.",
    learned: [
      { label: "x86 Assembly language", icon: "assembly" },
      { label: "CPU architecture & registers", icon: "terminal" },
      { label: "BIOS & hardware interrupts", icon: "binary" },
      { label: "Memory-mapped I/O", icon: "assembly" },
    ],
    built: [
      {
        name: "Snake game",
        note: "Written entirely in assembly language",
        stack: ["assembly"],
        slug: "assembly-snake",
        private: true,
      },
    ],
    unlocks: ["Assembly"],
  },

  // 12. Information Security & DDoS Firewall
  {
    id: "security-firewall",
    start: "2026-03",
    end: "2026-04",
    commit: "feat: security, dos and ddos firewall, packet inspection",
    title: "Information Security & DDoS Firewall",
    headline: "Threat Modeling, Cryptography & Traffic Mitigation",
    line: "Explored network security, cryptography, penetration testing, and packet inspection. Built a custom DoS and DDoS interception firewall in Python protecting web applications against volumetric attacks.",
    story: "In the heavy semester, I explored information security and defensive engineering. I studied cryptographic hashing, asymmetric key exchange, session hijacking, and defense-in-depth against SQL injection and cross-site scripting (XSS). To defend against volumetric floods, I built a custom Python packet-interception firewall for a PERN application, featuring dynamic IP rate-limiting and connection quarantine tables, audited against attack payloads simulated from Linux.",
    breakthrough: "Security cannot be an afterthought bolted onto code—it must be architected into every layer from inception.",
    learned: [
      { label: "Information security & cryptography", icon: "shieldcheck" },
      { label: "Packet inspection & traffic analysis", icon: "network" },
      { label: "DoS / DDoS mitigation algorithms", icon: "shieldcheck" },
      { label: "Rate-limiting & IP quarantine", icon: "terminal" },
      { label: "Linux security & attack testing", icon: "linux" },
    ],
    built: [
      {
        name: "DoS and DDoS firewall",
        note: "A Python firewall inside a PERN project",
        stack: ["python", "postgresql", "express", "react", "node"],
        slug: "ddos-firewall",
        github: GH + "Security_Project",
      },
      {
        name: "Hardened PERN app",
        note: "Validation, verification, authentication, SQL injection prevention tested with Linux attacks",
        stack: ["postgresql", "express", "react", "node", "linux"],
        slug: "hardened-pern",
        github: GH + "Security_Project",
      },
    ],
    unlocks: ["Linux", "PostgreSQL"],
  },

  // 13. AI Search & Heuristic Solvers (AI Puzzle Solver)
  {
    id: "ai-puzzle-solver",
    start: "2026-04",
    end: "2026-05",
    commit: "feat: ai algorithms, state-space search, heuristics",
    title: "AI Search & Heuristic Solvers",
    headline: "State-Space Exploration & Informed Heuristics",
    line: "Explored core artificial intelligence techniques: informed search, A*, Breadth-First Search, Depth-First Search, heuristics, and state-space exploration algorithms.",
    story: "I explored artificial intelligence from first principles, studying state-space representation, combinatorial search trees, and algorithmic pruning. I implemented informed search strategies including A*, Breadth-First Search, and Depth-First Search, developing admissibility and consistency heuristics (such as Manhattan distance and linear conflicts) to solve sliding tile and 8-puzzle challenges with minimal step expansions.",
    breakthrough: "Intelligence in software is the art of evaluating heuristic promises to navigate immense exponential possibilities.",
    learned: [
      { label: "A* search & heuristic functions", icon: "brain" },
      { label: "Breadth-First & Depth-First Search", icon: "binary" },
      { label: "State-space tree exploration", icon: "gitbranch" },
      { label: "Algorithm complexity & pruning", icon: "brain" },
    ],
    built: [
      {
        name: "AI puzzle solver",
        note: "Solves puzzles with several AI algorithms",
        stack: ["nextjs", "python", "postgresql"],
        slug: "ai-puzzle-solver",
        github: GH + "AI-Mid-Project",
      },
    ],
    unlocks: [],
  },

  // 14. Applied AI & Parking Vision (AI-Powered Parking System)
  {
    id: "ai-parking-system",
    start: "2026-05",
    end: "2026-05",
    commit: "feat: ai parking system, computer vision, space detection",
    title: "Applied AI & Parking Vision",
    headline: "Computer Vision, Spatial Detection & Model Inference",
    line: "Engineered an intelligent parking management system utilizing computer vision and AI model inference to track space occupancy in real time.",
    story: "Moving AI from theoretical puzzles to physical environments, I engineered an automated parking space detection platform. Leveraging OpenCV and computer vision techniques, the system captures real-time video frames, extracts region-of-interest parking bays, and runs inferencing to classify occupancy status with sub-second latency. I connected the visual pipeline to a Next.js administrative dashboard and PostgreSQL database.",
    breakthrough: "The most impactful AI systems marry computer vision inference with responsive, reliable full-stack software.",
    learned: [
      { label: "Computer vision & frame processing", icon: "brain" },
      { label: "Object detection & spatial analysis", icon: "brain" },
      { label: "Real-time video stream inference", icon: "network" },
      { label: "Full-stack Next.js & Python integration", icon: "nextjs" },
    ],
    built: [
      {
        name: "AI-powered parking system",
        note: "Real-time automated parking slot detection and management engine",
        stack: ["nextjs", "python", "postgresql"],
        slug: "ai-parking",
        private: true,
      },
    ],
    unlocks: ["Next.js", "MongoDB"],
  },

  // 15. MessPro in Production (Real Users)
  {
    id: "messpro-production",
    start: "2026-05",
    end: "2026-08",
    commit: "feat: messpro in production, 600+ users, aws ec2",
    title: "MessPro in Production",
    headline: "Production Scale: 600+ Real Users, AWS EC2 & Nginx Balancing",
    line: "Served as Team Lead and System Architect for MessPro, a mission-critical hostel management platform deployed on AWS EC2 with Nginx load balancing, serving 600+ real daily users across 2 hostels.",
    story: "I stepped into the role of Team Lead and System Architect for MessPro, a mission-critical hostel management platform designed for university students. Deployed on AWS EC2, the production system utilizes Nginx reverse-proxy load balancing, Redis in-memory session caching, and WebSocket event feeds. MessPro actively serves over 600 daily student users across 2 university hostels at UET KSK, tested to support bursts up to 2,000+ concurrent requests.",
    breakthrough: "Writing code is only 20% of engineering; managing live users, zero downtime, database migrations, and team velocity is the other 80%.",
    learned: [
      { label: "AWS EC2 deployment & infrastructure", icon: "aws" },
      { label: "Nginx reverse proxy & load balancing", icon: "nginx" },
      { label: "Redis in-memory caching & session store", icon: "redis" },
      { label: "WebSocket real-time updates", icon: "socketio" },
      { label: "Engineering team leadership & SLA", icon: "users" },
    ],
    built: [
      {
        name: "MessPro",
        note: "Team Lead and system architecture. 600+ users served in 2 hostels at UET New Campus, Kala Shah Kaku. Tested to a capacity of 2000+ users. WebSockets in use",
        stack: ["react", "typescript", "tailwind", "express", "node", "mongodb", "redis", "nginx", "aws"],
        slug: "messpro",
        live: "https://messpro.duckdns.org",
        private: true,
      },
    ],
    unlocks: ["TypeScript", "Redis", "Nginx", "AWS"],
  },

  // 16. Freelance Delivery: Auto SMS (Freelancing)
  {
    id: "freelance-autosms",
    start: "2026-08",
    end: "2026-09",
    commit: "feat: freelance client delivery, autosms, flutter",
    title: "Freelance Delivery: Auto SMS",
    headline: "Commercial Delivery: Mobile Flutter Automation for Clients",
    line: "Delivered commercial client solutions as a freelance software engineer. Architected Auto SMS, a cross-platform mobile utility that automates multi-device SMS dispatching for an agency.",
    story: "Branching into freelance commercial software development, I partnered with an agency client to solve multi-device messaging bottlenecks. I architected and shipped Auto SMS, a cross-platform Flutter mobile application that interfaces with device telephony services and background schedulers to automate SMS delivery across multiple SIMs and numbers, satisfying strict client specifications and deadlines.",
    breakthrough: "Freelancing proves your skills in the market: delivering value means translating fuzzy business requirements into working software.",
    learned: [
      { label: "Client requirements & freelance delivery", icon: "users" },
      { label: "Flutter mobile architecture", icon: "flutter" },
      { label: "Telephony & background automation services", icon: "terminal" },
      { label: "Commercial production delivery", icon: "filetext" },
    ],
    built: [
      {
        name: "AutoSMS",
        note: "Part-time freelance app that automates SMS across different numbers for a client's agency",
        stack: ["flutter"],
        slug: "autosms",
        private: true,
      },
    ],
    unlocks: ["Flutter"],
  },

  // 17. Enterprise Systems & UET Attendance
  {
    id: "now",
    start: "2026-09",
    end: "now",
    commit: "wip: university attendance system, .net c#",
    title: "Enterprise Systems & UET Attendance",
    headline: "Ongoing Frontier: Enterprise .NET, Operating Systems & University Automation",
    line: "Building the University of Engineering and Technology's attendance and weekly schedule system, while learning operating systems, machine learning and enterprise application development.",
    story: "Today, I am engineering the official attendance and timetable scheduling system for the University of Engineering and Technology (UET). Built with a Flutter mobile client and an enterprise .NET C# backend leveraging Entity Framework and N-tier architecture, the platform automates teacher lecture sessions, dynamic student QR verification, and conflict-free weekly scheduling, while I deepen my studies in operating systems and machine learning.",
    breakthrough: "Engineering is not a destination with a finish line—it is a continuous pursuit of architectural elegance and technical excellence.",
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
        slug: "uet-attendance",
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
  // At the last chapter ("now"), also add THREADS skills to reach total (31)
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
