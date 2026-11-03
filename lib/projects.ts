import type { IconKey } from "@/lib/skill-icons";

export interface MapSubNode {
  label: string;
  detail?: string;
}

export interface MapNode {
  id: string;
  label: string;
  icon?: IconKey;
  icons?: IconKey[];
  subtext?: string;
  subnodes?: MapSubNode[];
  ariaText?: string;
}

export interface MapLayer {
  id: string;
  title: string;
  nodes: MapNode[];
}

export interface MapEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

export interface ProjectSystemMap {
  layers: MapLayer[];
  edges: MapEdge[];
  boundaryLabel?: string;
  boundaryFromLayer?: number;
  boundaryToLayer?: number;
  annotation?: string;
  ariaAlternative?: string;
}

export interface ProjectProduct {
  tagline: string;
  features: string[];
}

export interface Project {
  id: string;
  name: string;
  role?: string;
  period?: string;
  summary: string;
  stack: IconKey[];
  facts: string[];
  systemMap: ProjectSystemMap;
  links?: {
    live?: string;
    source?: string;
  };
  product?: ProjectProduct;
  infraExtras?: string[];
  instances?: number;
  private?: boolean;
}

export interface JourneyProject {
  id: string;
  name: string;
  category: "Flagship" | "Security & Full-Stack" | "AI & Systems" | "Foundations & DSA";
  period: string;
  summary: string;
  stack: IconKey[];
  highlights: string[];
  github?: string;
  live?: string;
  private?: boolean;
  role?: string;
}

export const PROJECTS: Project[] = [
  // 1. MessPro - Flagship Project
  {
    id: "messpro",
    name: "MessPro",
    role: "Team Lead, System Architecture",
    period: "May 2026 to September 2026",
    summary:
      "MERN platform for residential hostel management serving 600+ users across 2 hostels at UET New Campus, Kala Shah Kaku; tested to a capacity of 2000+ users. Deployed on AWS EC2 with Nginx load balancing.",
    stack: ["mongodb", "express", "react", "node", "typescript", "tailwind", "redis", "nginx", "aws", "docker", "vps", "git", "githubactions"],
    facts: [
      "MERN platform for residential hostel management; 600+ users served across 2 hostels, tested to a capacity of 2000+ users.",
      "Deployed on AWS EC2 with Nginx load balancing across the app tier.",
      "Owned product architecture and system design across backend, frontend and infrastructure.",
      "Ran agile sprints for developers.",
    ],
    product: { tagline: "", features: [] as string[] },
    infraExtras: [] as string[],
    instances: undefined as number | undefined,
    private: true,
    systemMap: {
      boundaryLabel: "AWS EC2",
      boundaryFromLayer: 1,
      ariaAlternative:
        "Users reach messpro.duckdns.org, Nginx load balances across the Node.js and Express app instances on AWS EC2, which read and write MongoDB, with Redis caching and WebSockets connected to React.",
      layers: [
        {
          id: "clients",
          title: "Client & Edge",
          nodes: [
            {
              id: "mp-users",
              label: "Users",
              subtext: "messpro.duckdns.org",
              ariaText: "Users reaching messpro.duckdns.org",
            },
            {
              id: "mp-react",
              label: "React client",
              icon: "react",
              subtext: "Browser bundle",
              ariaText: "React client bundle served to browser",
            },
          ],
        },
        {
          id: "balancer",
          title: "Load Balancer",
          nodes: [
            {
              id: "mp-nginx",
              label: "Load balancer",
              icon: "nginx",
              subtext: "Nginx reverse proxy",
              ariaText: "Nginx load balancer on AWS EC2",
            },
          ],
        },
        {
          id: "apptier",
          title: "App Tier",
          nodes: [
            {
              id: "mp-app",
              label: "App instances",
              icons: ["node", "express"],
              subtext: "Node.js & Express runtime",
              ariaText: "Node.js and Express app instances on AWS EC2",
            },
            {
              id: "mp-redis",
              label: "Redis",
              icon: "redis",
              subtext: "In-memory cache",
              ariaText: "Redis attached to the app tier",
            },
          ],
        },
        {
          id: "database",
          title: "Data Layer",
          nodes: [
            {
              id: "mp-mongo",
              label: "MongoDB",
              icon: "mongodb",
              subtext: "Document store",
              ariaText: "MongoDB database on AWS EC2",
            },
          ],
        },
      ],
      edges: [
        { from: "mp-users", to: "mp-react" },
        { from: "mp-users", to: "mp-nginx", label: "requests" },
        { from: "mp-react", to: "mp-app", label: "WebSockets" },
        { from: "mp-nginx", to: "mp-app", label: "load balanced" },
        { from: "mp-app", to: "mp-redis" },
        { from: "mp-app", to: "mp-mongo", label: "queries" },
      ],
    },
    links: {
      // CONFIRM: tested live https://messpro.duckdns.org
      live: "https://messpro.duckdns.org",
    },
  },

  // 2. FastGo Logistics Engine
  {
    id: "fastgo",
    name: "FastGo Logistics Engine (SmartShip)",
    summary:
      "A high-performance logistics simulation for Last Mile Delivery with a custom tick-based simulation loop. Implements Dijkstra's algorithm for dynamic shortest-path routing, a custom max-heap sorting parcels by urgency, and a hash table with quadratic probing built from scratch with no STL.",
    stack: ["cplusplus", "crow", "sqlite", "javascript"],
    facts: [
      "A high-performance logistics simulation for \"Last Mile Delivery\" with a custom tick-based simulation loop.",
      "Dijkstra's algorithm for dynamic shortest-path routing with real-time rerouting around road closures.",
      "A custom max-heap that sorts parcels by urgency, and a quadratic-probing hash table built from scratch with no STL.",
      "A REST API in Crow serving a real-time dashboard that visualizes graph-based delivery routes.",
    ],
    systemMap: {
      annotation: "tick-based simulation loop",
      layers: [
        {
          id: "dash",
          title: "UI / Dashboard",
          nodes: [
            {
              id: "fastgo-ui",
              label: "JavaScript Dashboard",
              icon: "javascript",
              subtext: "Graph route visualizer",
              ariaText: "JavaScript real-time dashboard visualizing routes and city nodes",
            },
          ],
        },
        {
          id: "api",
          title: "REST API",
          nodes: [
            {
              id: "fastgo-crow",
              label: "Crow REST API",
              icon: "crow",
              subtext: "HTTP endpoint layer",
              ariaText: "Crow C++ REST API exposing simulation control and metrics",
            },
          ],
        },
        {
          id: "engine",
          title: "C++ Engine (No STL)",
          nodes: [
            {
              id: "fastgo-core",
              label: "Dijkstra Engine",
              icon: "cplusplus",
              subtext: "Adjacency matrix graph",
              ariaText: "C++ routing core with dynamic Dijkstra shortest-path calculations",
            },
            {
              id: "fastgo-heap",
              label: "Urgency Max-Heap",
              subtext: "Priority queue (no STL)",
              ariaText: "Custom max-heap binary heap sorting parcels by deadline priority",
            },
            {
              id: "fastgo-hash",
              label: "Quadratic Hash Table",
              subtext: "Key-value parcel index",
              ariaText: "Custom hash table with quadratic collision probing",
            },
          ],
        },
        {
          id: "storage",
          title: "Persistence",
          nodes: [
            {
              id: "fastgo-db",
              label: "SQLite",
              icon: "sqlite",
              subtext: "Persistence & road states",
              ariaText: "SQLite database storing simulation states and historical runs",
            },
          ],
        },
      ],
      edges: [
        { from: "fastgo-ui", to: "fastgo-crow", label: "REST calls" },
        { from: "fastgo-crow", to: "fastgo-core", label: "dispatches" },
        { from: "fastgo-core", to: "fastgo-heap", label: "schedules" },
        { from: "fastgo-core", to: "fastgo-hash", label: "lookups" },
        { from: "fastgo-core", to: "fastgo-db", label: "persists" },
      ],
    },
    links: {
      source: "https://github.com/Abdul-Manan-PG/FastGo",
    },
  },

  // 3. Real-Time Chat & Voice Platform (ChatGo)
  {
    id: "chat",
    name: "ChatGo: Real-Time Chat & Voice Platform",
    summary:
      "A real-time socket-driven communication system built on Flask and Socket.IO. Features bidirectional events for sub-50ms message dispatch, private and channel messaging, presence detection, and integrated voice/video calling powered by WebRTC peer mesh with STUN fallback.",
    stack: ["python", "flask", "socketio"],
    facts: [
      "Bidirectional WebSocket transport using Flask-SocketIO for real-time messaging with room-based broadcast.",
      "Sub-50ms text message dispatch and instantaneous typing indicators via socket event listeners.",
      "Integrated WebRTC peer-to-peer audio and video calling with STUN server session negotiation.",
      "Presence detection with heartbeat pings tracking active, idle, and disconnected client states.",
    ],
    systemMap: {
      annotation: "WebRTC peer mesh for media",
      layers: [
        {
          id: "client",
          title: "Chat Client",
          nodes: [
            {
              id: "chat-ui",
              label: "Web Client",
              subtext: "DOM + Socket.io client",
              ariaText: "Browser chat client handling socket events and WebRTC peer connection",
            },
          ],
        },
        {
          id: "signaling",
          title: "Signaling & Transport",
          nodes: [
            {
              id: "chat-flask",
              label: "Flask-SocketIO",
              icon: "flask",
              subtext: "Event dispatch & auth",
              ariaText: "Flask-SocketIO server handling room routing and signaling exchange",
            },
            {
              id: "chat-socket",
              label: "Socket.IO Engine",
              icon: "socketio",
              subtext: "WebSocket fallback",
              ariaText: "Socket.IO engine managing persistent client sockets",
            },
          ],
        },
        {
          id: "media",
          title: "Media Mesh",
          nodes: [
            {
              id: "chat-webrtc",
              label: "WebRTC Mesh",
              subtext: "P2P audio & video",
              ariaText: "WebRTC direct peer-to-peer audio and video streaming",
            },
          ],
        },
      ],
      edges: [
        { from: "chat-ui", to: "chat-flask", label: "WebSocket / events" },
        { from: "chat-flask", to: "chat-socket", label: "manages" },
        { from: "chat-ui", to: "chat-webrtc", label: "P2P media", dashed: true },
      ],
    },
    links: {
      source: "https://github.com/Abdul-Manan-PG/Computer_Networks_project_chatting_application_python",
    },
  },
];

const GH = "https://github.com/Abdul-Manan-PG/";

export const ALL_JOURNEY_PROJECTS: JourneyProject[] = [
  // 1. MessPro Flagship
  {
    id: "messpro",
    name: "MessPro Residential Hostel SaaS",
    category: "Flagship",
    role: "Team Lead, System Architecture",
    period: "May 2026 – September 2026",
    summary:
      "Production residential hostel management platform serving 600+ users across 2 hostels at UET New Campus, Kala Shah Kaku; load tested to a capacity of 2000+ users. Deployed on AWS EC2 with Nginx load balancing and WebSockets.",
    stack: ["mongodb", "express", "react", "node", "typescript", "tailwind", "redis", "nginx", "aws", "docker", "vps", "git", "githubactions"],
    highlights: [
      "600+ real users served across 2 operating hostels",
      "Tested to a capacity of 2000+ concurrent users",
      "Nginx reverse proxy load balancing over Node.js app instances",
      "Redis in-memory caching and real-time WebSockets integration",
    ],
    live: "https://messpro.duckdns.org",
    private: true,
  },
  // 2. FastGo
  {
    id: "fastgo",
    name: "FastGo Logistics Simulation Engine",
    category: "Flagship",
    period: "September 2025 – January 2026",
    summary:
      "A high-performance last-mile delivery simulation with a custom tick-based loop. Built from scratch with no STL: Dijkstra dynamic shortest path routing, quadratic-probing hash table, and priority urgency max-heap.",
    stack: ["cplusplus", "crow", "sqlite", "javascript", "react"],
    highlights: [
      "Zero STL dependencies: custom binary max-heap and quadratic hash table",
      "Dynamic Dijkstra rerouting around live simulated road closures",
      "Crow C++ REST API feeding a real-time route visualizer dashboard",
    ],
    github: GH + "FastGo",
  },
  // 3. ChatGo
  {
    id: "chatgo",
    name: "ChatGo Real-Time & Voice Network",
    category: "Flagship",
    period: "September 2025 – January 2026",
    summary:
      "Socket-driven communication platform built on computer networking fundamentals. Features room routing, sub-50ms message delivery, presence tracking, and WebRTC peer-to-peer audio and video calling.",
    stack: ["python", "flask", "socketio", "database"],
    highlights: [
      "Bidirectional WebSocket transport with Flask-SocketIO event routing",
      "WebRTC direct mesh media streaming with STUN negotiation",
      "Tested across multiple physical machines on local network",
    ],
    github: GH + "Computer_Networks_project_chatting_application_python",
  },
  // 4. Hardened PERN App
  {
    id: "hardened-pern",
    name: "Hardened PERN Application",
    category: "Security & Full-Stack",
    period: "February 2026 – May 2026",
    summary:
      "A security-hardened full-stack application built with PostgreSQL, Express, React, and Node.js. Incorporates deep defense mechanisms against SQL injection, CSRF, XSS, session tampering, and SSL bypass, verified through Linux attack simulations.",
    stack: ["postgresql", "express", "react", "node", "linux", "docker"],
    highlights: [
      "Parameter validation, verification, and SQL injection prevention",
      "Strict session management, secure cookie rotation, and SSL enforcement",
      "Audited and penetration tested with live attack payloads simulated from Linux",
    ],
    github: GH + "Security_Project",
  },
  // 5. Python DoS & DDoS Firewall
  {
    id: "ddos-firewall",
    name: "DoS & DDoS Interception Firewall",
    category: "Security & Full-Stack",
    period: "February 2026 – May 2026",
    summary:
      "A custom Python-powered network and application-level firewall designed to detect, rate-limit, and intercept volumetric floods and malicious HTTP connection bursts targeting PERN endpoints.",
    stack: ["python", "linux", "postgresql", "express", "react", "node"],
    highlights: [
      "Dynamic rate-limiting and client IP connection tracking",
      "Interception of volumetric and application-layer flood patterns",
      "Real-time IP quarantine table integrated with backend routes",
    ],
    github: GH + "Security_Project",
  },
  // 6. University Attendance & Schedule System
  {
    id: "uet-attendance",
    name: "University Attendance & Weekly Schedule Organizer",
    category: "Security & Full-Stack",
    period: "September 2026 – Present",
    summary:
      "Enterprise automation platform for the University of Engineering and Technology (UET). Automates teacher class sessions, student QR-code attendance verification, and weekly timetable scheduling.",
    stack: ["flutter", "dotnet", "csharp", "azure"],
    highlights: [
      "Flutter mobile application with fast dynamic QR scanning",
      ".NET C# backend implementing N-tier architecture and Entity Framework",
      "Automated attendance aggregation and timetable collision detection",
    ],
    private: true,
  },
  // 7. AutoSMS Freelance Platform
  {
    id: "autosms",
    name: "AutoSMS Agency Automation App",
    category: "Security & Full-Stack",
    period: "May 2026 – September 2026",
    summary:
      "Part-time freelance client application built in Flutter for marketing agency workflows. Automates bulk SMS dispatch, message templating, and schedule distribution across multiple SIMs and phone numbers.",
    stack: ["flutter"],
    highlights: [
      "Multi-number rotation and dynamic message personalization",
      "Automated batch queuing with background daemon execution",
      "Custom analytics dashboard tracking delivery confirmations",
    ],
    private: true,
  },
  // 8. AI Puzzle Solver
  {
    id: "ai-puzzle-solver",
    name: "Algorithmic AI Puzzle Solver",
    category: "AI & Systems",
    period: "February 2026 – May 2026",
    summary:
      "Intelligent heuristic puzzle solving engine applying multiple AI search algorithms (A* search, greedy best-first, iterative deepening, and minimax) to solve state-space grid problems with visual step replay.",
    stack: ["nextjs", "python", "postgresql"],
    highlights: [
      "Multiple AI algorithmic approaches compared for node expansions and optimality",
      "Full-stack visualization with Next.js frontend and Python backend",
      "Heuristic distance evaluations (Manhattan and Euclidean cost metrics)",
    ],
    github: GH + "AI-Mid-Project",
  },
  // 9. AI-Powered Parking System
  {
    id: "ai-parking",
    name: "AI-Powered Automated Parking System",
    category: "AI & Systems",
    period: "February 2026 – May 2026",
    summary:
      "Computer vision and heuristics based smart parking manager. Predicts slot occupancy, optimizes vehicle placement, and logs ingress/egress transactions into a relational PostgreSQL database.",
    stack: ["nextjs", "python", "postgresql"],
    highlights: [
      "Occupancy detection algorithm predicting lot bottlenecks",
      "Automated slot allocation reducing transit time",
      "Persistent audit trail with Next.js admin portal",
    ],
    private: true,
  },
  // 10. Snake Game in Assembly
  {
    id: "assembly-snake",
    name: "Snake Game in x86 Assembly",
    category: "AI & Systems",
    period: "February 2026 – May 2026",
    summary:
      "Classic Snake game developed in pure assembly language. Directly programs CPU registers, BIOS video interrupts (INT 10h), and hardware timer ticks (INT 1Ah) without standard runtime libraries.",
    stack: ["assembly"],
    highlights: [
      "Direct VGA mode memory manipulation and timer interrupt hooks",
      "Zero high-level language runtime: pure register allocation and jumps",
      "Dynamic collision detection and scoreboard rendering in terminal mode",
    ],
    private: true,
  },
  // 11. E-Voting System (OOP C++)
  {
    id: "e-voting-system",
    name: "Cryptographic E-Voting System",
    category: "Foundations & DSA",
    period: "February 2025 – May 2025",
    summary:
      "Secure electronic voting architecture engineered in C++ using strict Object-Oriented Programming (encapsulation, inheritance, polymorphism) coupled with an SQL Server relational database and a React dashboard.",
    stack: ["react", "cplusplus", "database"],
    highlights: [
      "Strict OOP hierarchy modeling voters, candidates, ballots, and audits",
      "Tamper-resistant vote recording with cryptographic tally hashing",
      "Cross-language connection bridging C++ core with a React frontend",
    ],
    github: GH + "E-voting-System-Project-OOP",
  },
  // 12. Game Store Web Platform
  {
    id: "game-store",
    name: "Game Store E-Commerce Platform",
    category: "Foundations & DSA",
    period: "February 2025 – May 2025",
    summary:
      "A modern digital gaming marketplace built with a React & Tailwind CSS frontend, backed by a custom Python server communicating with an SQL Server relational database.",
    stack: ["react", "tailwind", "python", "database"],
    highlights: [
      "Interactive catalog with category filtering and cart state management",
      "Relational SQL Server database schema modeling games, orders, and users",
      "Responsive, clean utility-first styling with Tailwind CSS",
    ],
    github: GH + "Game-Store-website",
  },
  // 13. LeetCode Algorithmic Solutions
  {
    id: "leetcode-solutions",
    name: "LeetCode Algorithmic Problem Solutions",
    category: "Foundations & DSA",
    period: "June 2025 – August 2025",
    summary:
      "A structured public repository compiling hundreds of solved LeetCode algorithmic challenges across arrays, dynamic programming, trees, graphs, heaps, and binary search.",
    stack: ["cplusplus", "python", "git", "githubactions"],
    highlights: [
      "Solutions written with time and space complexity evaluations",
      "Covers advanced tree traversals, two-pointer methods, and graph BFS/DFS",
      "Maintained with continuous version control on GitHub",
    ],
    github: GH + "Leet_Code_Problems",
  },
  // 14. Pharmacy Management System
  {
    id: "pharmacy-management",
    name: "Pharmacy Inventory Management System",
    category: "Foundations & DSA",
    period: "September 2024 – January 2025",
    summary:
      "Early C++ systems application managing medicine inventories, supplier records, expiration alerts, and sales transactions via formatted file persistence.",
    stack: ["cplusplus"],
    highlights: [
      "Demonstrates early mastery of pointers, dynamic memory, and structs",
      "Fast file I/O operations for stock persistence",
    ],
    private: true,
  },
  // 15. Terminal Number Guessing Game
  {
    id: "guessing-game",
    name: "Interactive Number Guessing Game",
    category: "Foundations & DSA",
    period: "September 2024 – January 2025",
    summary:
      "Python terminal game with binary search difficulty analysis, state feedback, and high-score tracking.",
    stack: ["python"],
    highlights: ["Early logic and flow-control program in Python terminal"],
    private: true,
  },
  // 16. Web Calculator
  {
    id: "web-calculator",
    name: "Responsive Web Calculator",
    category: "Foundations & DSA",
    period: "June 2024",
    summary:
      "Frontend calculator application built with semantic HTML5, modern CSS3 layout styling, and vanilla JavaScript DOM manipulation.",
    stack: ["html5", "css3", "javascript"],
    highlights: ["First interactive calculation engine built with vanilla DOM events and responsive CSS"],
    private: true,
  },
  // 17. Netflix & Spotify Clones (web_development repo)
  {
    id: "web-dev-clones",
    name: "Netflix & Spotify Frontend Clones",
    category: "Foundations & DSA",
    period: "June 2024",
    summary:
      "Interactive UI reproductions of Netflix and Spotify web experiences built to practice semantic layout, responsive CSS, media queries, flexbox/grid, and DOM state handling. Housed in private web_development repository.",
    stack: ["html5", "css3", "javascript", "git"],
    highlights: [
      "Pixel-perfect replication of streaming media UI layouts and navigation headers",
      "Dynamic media cards, hover states, audio player controls, and responsive styling",
      "Early web foundation practice stored in private web_development repository",
    ],
    private: true,
  },
];
