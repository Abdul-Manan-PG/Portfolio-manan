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

export const PROJECTS: Project[] = [
  // 1. MessPro - Flagship Project
  {
    id: "messpro",
    name: "MessPro",
    role: "Team Lead, System Architecture",
    period: "May 2026 to September 2026",
    summary:
      "MERN platform for residential hostel management serving 600+ users across 2 hostels at UET New Campus, Kala Shah Kaku; tested to a capacity of 2000+ users. Deployed on AWS EC2 with Nginx load balancing.",
    stack: ["mongodb", "express", "react", "node", "typescript", "tailwind", "redis", "nginx", "aws"],
    facts: [
      "MERN platform for residential hostel management; 600+ users served across 2 hostels, tested to a capacity of 2000+ users.",
      "Deployed on AWS EC2 with Nginx load balancing across the app tier.",
      "Owned product architecture and system design across backend, frontend and infrastructure.",
      "Ran agile sprints for developers.",
    ],
    // Open items: render nothing when empty/undefined
    product: { tagline: "", features: [] as string[] }, // CONFIRM: product description and features, to be provided
    infraExtras: [] as string[], // CONFIRM: "other things" beyond Nginx load balancing (e.g. SSL, process manager)
    instances: undefined as number | undefined, // CONFIRM: number of app instances behind Nginx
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
