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
    // Paste real project URLs here when ready:
    live?: string;
    source?: string;
  };
  product?: ProjectProduct;
  infraExtras?: string[];
  scaleNote?: string;
  instances?: number;
}

export const PROJECTS: Project[] = [
  // 1. MessPro - Flagship Project
  {
    id: "messpro",
    name: "MessPro",
    role: "Team Lead, System Architecture",
    period: "May 2026 to September 2026",
    summary:
      "Full-stack MERN platform for residential hostel management. Scaled from 600+ users across 2 operating hostels at UET KSK to 2000+ users, deployed on AWS EC2 with Nginx load balancing.",
    stack: ["mongodb", "redis", "express", "react", "node", "nginx", "aws"],
    facts: [
      "MERN platform for residential hostel management with Redis in-memory caching.",
      "Deployed on AWS EC2 with Nginx load balancing across the app tier.",
      "Owned product architecture and system design across backend, frontend and infrastructure.",
      "Ran agile sprints for developers while contributing to backend and UI/UX.",
    ],
    // Open items: render nothing when empty/undefined
    product: { tagline: "", features: [] as string[] }, // CONFIRM: product description and features, to be provided
    infraExtras: [] as string[], // CONFIRM: "other things" beyond Nginx load balancing (e.g. SSL, process manager)
    scaleNote: "", // CONFIRM: is 2000+ users served, or load-tested capacity?
    instances: undefined as number | undefined, // CONFIRM: number of app instances behind Nginx
    systemMap: {
      boundaryLabel: "AWS EC2",
      boundaryFromLayer: 1,
      ariaAlternative:
        "Users reach messpro.duckdns.org, Nginx load balances across the Node.js and Express app instances on AWS EC2, which read and write MongoDB and cache with Redis.",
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
          ],
        },
        {
          id: "database",
          title: "Data & Cache",
          nodes: [
            {
              id: "mp-redis",
              label: "Redis",
              icon: "redis",
              subtext: "Cache & sessions",
              ariaText: "Redis in-memory cache and session store on AWS EC2",
            },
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
        { from: "mp-nginx", to: "mp-app", label: "load balanced" },
        { from: "mp-app", to: "mp-redis", label: "cache" },
        { from: "mp-app", to: "mp-mongo", label: "queries" },
      ],
    },
    links: {
      // CONFIRM: tested live https://messpro.duckdns.org (HTTP 200)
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
              label: "C++ Engine Core",
              icon: "cplusplus",
              subtext: "Tick simulation",
              subnodes: [
                { label: "Dijkstra routing", detail: "dynamic shortest path" },
                { label: "Max-heap", detail: "urgency parcel queue" },
                { label: "Hash table", detail: "quadratic probing O(1) lookups" },
              ],
              ariaText:
                "C++ logistics engine with Dijkstra routing, custom max-heap by urgency, and quadratic-probing hash table",
            },
          ],
        },
        {
          id: "data",
          title: "Persistence",
          nodes: [
            {
              id: "fastgo-db",
              label: "SQLite Store",
              icon: "sqlite",
              subtext: "Embedded storage",
              ariaText: "SQLite local database storing delivery logs and city topology",
            },
          ],
        },
      ],
      edges: [
        { from: "fastgo-ui", to: "fastgo-crow", label: "REST" },
        { from: "fastgo-crow", to: "fastgo-core", label: "IPC / Call" },
        { from: "fastgo-core", to: "fastgo-db", label: "Persist" },
      ],
    },
    links: {},
  },

  // 3. Real-Time Chat Application
  {
    id: "chat",
    name: "Real-Time Chat Application",
    summary:
      "Real-time communication suite providing 1-to-1 private chats and multi-user chat rooms with WebSockets for bi-directional full-duplex communication, Python threading for concurrent sessions, and voice and video calling.",
    stack: ["python", "flask", "socketio"],
    facts: [
      "1-to-1 private chats and multi-user chat rooms.",
      "WebSockets for bi-directional full-duplex communication.",
      "Python threading to handle multiple active user sessions and background tasks.",
      "Voice and video calling alongside text.",
    ],
    systemMap: {
      annotation: "1-to-1 & rooms",
      layers: [
        {
          id: "clients",
          title: "Clients",
          nodes: [
            {
              id: "chat-client",
              label: "Client Web / App",
              subtext: "1-to-1 & room chat",
              ariaText: "Web client with private 1-to-1 and group room chat interfaces",
            },
          ],
        },
        {
          id: "realtime",
          title: "Realtime Channel",
          nodes: [
            {
              id: "chat-socket",
              label: "Socket.IO & WebSockets",
              icon: "socketio",
              subtext: "Full-duplex communication",
              ariaText: "Socket.IO WebSocket layer managing bi-directional event transport",
            },
          ],
        },
        {
          id: "backend",
          title: "App Server",
          nodes: [
            {
              id: "chat-flask",
              label: "Flask Server",
              icon: "flask",
              subtext: "Python application core",
              subnodes: [
                { label: "threads: sessions & tasks", detail: "concurrent workers" },
                { label: "voice & video streams", detail: "media signaling" },
              ],
              ariaText:
                "Flask server orchestrating Python threading for user sessions and voice/video signaling",
            },
          ],
        },
      ],
      edges: [
        { from: "chat-client", to: "chat-socket", label: "WebSocket" },
        { from: "chat-socket", to: "chat-flask", label: "Events / Signals" },
      ],
    },
    links: {},
  },
];
