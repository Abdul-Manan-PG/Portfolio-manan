"use client";

import React, { createContext, useContext, useState, useRef, useEffect } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SkillIcon from "@/components/SkillIcon";
import type { IconKey } from "@/lib/skill-icons";

gsap.registerPlugin(ScrollTrigger);

// ============================================================================
// CONTEXT & TYPES
// ============================================================================
interface RouteContextType {
  progress: number;
  activeStation: number;
  totalStations: number;
}

const RouteContext = createContext<RouteContextType>({
  progress: 0,
  activeStation: 0,
  totalStations: 8,
});

export const useRoute = () => useContext(RouteContext);

export interface StationData {
  index: number;
  id: string;
  side: "center" | "left" | "right";
  date: string;
  yearNumber: string;
  title: string;
  headline: string;
  narrative: string;
  breakthrough: string;
  skills: { name: string; icon: IconKey }[];
  milestone: { label: string; name: string };
  deepLink: string;
}

const STATIONS: StationData[] = [
  // 00 · Genesis
  {
    index: 0,
    id: "origin",
    side: "center",
    date: "MAY 2024",
    yearNumber: "2024",
    title: "Genesis: Absolute Zero",
    headline: "Pre-Engineering Student, Zero Lines of Code",
    narrative:
      "Starting with zero background in computer science, I was a pre-engineering student who had never written a single line of code or opened a terminal. There was no roadmap, only an intense curiosity about how digital systems function beneath the glass.",
    breakthrough:
      "Every engineer begins at zero; the only difference is the willingness to embrace the learning curve.",
    skills: [],
    milestone: { label: "Genesis", name: "Started from Absolute Zero" },
    deepLink: "/journey#chronicle-zero",
  },
  // 01 · Web Trio
  {
    index: 1,
    id: "web-trio",
    side: "left",
    date: "JUNE 2024",
    yearNumber: "2024",
    title: "The Web Trio & Client Internals",
    headline: "HTML5 Semantic Trees, CSS3 Box Models & Vanilla JavaScript",
    narrative:
      "Deciphered the mechanics of the web: DNS resolution, HTTP request-response cycles, and DOM tree construction. Reverse-engineered web interfaces by building responsive clones of Netflix and Spotify in a private development repository alongside an interactive calculation engine.",
    breakthrough:
      "Web applications are state transformed into interactive visual structures.",
    skills: [
      { name: "HTML5", icon: "html5" },
      { name: "CSS3", icon: "css3" },
      { name: "JavaScript", icon: "javascript" },
      { name: "Networks", icon: "network" },
    ],
    milestone: { label: "First Shipped UIs", name: "Streaming Clones & Calculator Engine" },
    deepLink: "/journey#chronicle-web",
  },
  // 02 · Pointers & Memory
  {
    index: 2,
    id: "pointers-memory",
    side: "right",
    date: "AUTUMN 2024",
    yearNumber: "2024",
    title: "Down to the Metal: Pointers & Memory",
    headline: "C++ Stack Frames, Raw Memory Addresses & Struct Allocation",
    narrative:
      "Stepped into C++ systems programming: manual memory management, 64-bit hexadecimal addresses, pointer dereferencing (*ptr), and stack vs heap frames. Architected a Pharmacy Inventory Management System managing medical stock records via raw binary and formatted file streams.",
    breakthrough:
      "Understanding memory addresses demystifies computers: data isn't abstract, it lives at specific physical coordinates in RAM.",
    skills: [
      { name: "C++", icon: "cplusplus" },
      { name: "Pointers", icon: "binary" },
      { name: "Python", icon: "python" },
      { name: "File I/O", icon: "terminal" },
    ],
    milestone: { label: "First Systems Architecture", name: "Pharmacy Inventory System" },
    deepLink: "/journey#chronicle-functions-pointers",
  },
  // 03 · OOP & Relational Databases
  {
    index: 3,
    id: "oop-databases",
    side: "left",
    date: "SPRING 2025",
    yearNumber: "2025",
    title: "OOP & Relational Databases",
    headline: "Encapsulation, SQL Server Normalization & Full-Stack Core",
    narrative:
      "Mastered OOP encapsulation, inheritance, polymorphism, and database normalization (1NF-3NF). Engineered a Cryptographic E-Voting System with voter ballot integrity, and a Game Store platform with an SQL Server relational database, Python server, and React frontend.",
    breakthrough:
      "Good OOP architecture isolates volatility: systems change easily when responsibilities have distinct physical boundaries.",
    skills: [
      { name: "C++", icon: "cplusplus" },
      { name: "SQL Server", icon: "database" },
      { name: "React", icon: "react" },
      { name: "Tailwind", icon: "tailwind" },
    ],
    milestone: { label: "Production Schemas", name: "Cryptographic E-Voting & Game Store" },
    deepLink: "/journey#chronicle-oop",
  },
  // 04 · FastGo Logistics Engine
  {
    index: 4,
    id: "fastgo-logistics",
    side: "right",
    date: "AUTUMN 2025",
    yearNumber: "2025",
    title: "FastGo Logistics Simulation Engine",
    headline: "Zero-STL Systems Programming & Dynamic Dijkstra Graphs",
    narrative:
      "Engineered FastGo entirely from scratch without standard library containers (zero STL). Built custom binary max-heaps, quadratic-probing hash tables, and dynamic Dijkstra shortest-path rerouting around live simulated road closures, coupled with a Crow C++ REST API.",
    breakthrough:
      "Zero STL: building fundamental data structures by hand reveals how CPU cache lines and memory layout dictate performance.",
    skills: [
      { name: "C++", icon: "cplusplus" },
      { name: "Crow C++", icon: "crow" },
      { name: "Algorithms", icon: "leetcode" },
      { name: "SQLite", icon: "database" },
    ],
    milestone: { label: "Algorithmic Engine", name: "FastGo High-Performance Routing" },
    deepLink: "/projects#project-fastgo",
  },
  // 05 · Real-Time Networks & Socket Topologies
  {
    index: 5,
    id: "networks-realtime",
    side: "left",
    date: "WINTER 2025",
    yearNumber: "2025",
    title: "Real-Time Networks & Socket Topologies",
    headline: "ChatGo SocketIO, WebRTC Mesh & Direct Peer Streaming",
    narrative:
      "Built ChatGo on foundational computer networking principles: bidirectional WebSockets, room-based socket multiplexing, presence tracking, and WebRTC peer-to-peer audio/video mesh negotiation tested across multiple physical machines on the local network.",
    breakthrough:
      "Real-time networks are asynchronous state synchronization under the constraint of physical network latency.",
    skills: [
      { name: "Python", icon: "python" },
      { name: "Flask", icon: "flask" },
      { name: "Socket.IO", icon: "socketio" },
      { name: "Networks", icon: "network" },
    ],
    milestone: { label: "Distributed Protocol", name: "ChatGo Real-Time & Voice Network" },
    deepLink: "/projects#project-chatgo",
  },
  // 06 · MessPro Multi-Hostel Production Scale
  {
    index: 6,
    id: "messpro-scale",
    side: "right",
    date: "SUMMER 2026",
    yearNumber: "2026",
    title: "MessPro Multi-Hostel Production Scale",
    headline: "Dual-Hostel Live Deployment: Docker, Redis, Nginx & AWS EC2",
    narrative:
      "Team Lead for MessPro, serving 600+ real students across 2 operating hostels at UET New Campus; load tested to a capacity of 2000+ concurrent requests. Architected Nginx reverse-proxy load balancing over containerized Node.js instances, Redis in-memory caching, and live WebSockets.",
    breakthrough:
      "Production code is only 30% of software engineering; the remaining 70% is reliability, telemetry, deployment pipelines, and failure mode design.",
    skills: [
      { name: "Docker", icon: "docker" },
      { name: "Redis", icon: "redis" },
      { name: "Nginx", icon: "nginx" },
      { name: "AWS EC2", icon: "aws" },
      { name: "Node.js", icon: "node" },
    ],
    milestone: { label: "Live Production Platform", name: "600+ Users across 2 Hostels" },
    deepLink: "/projects#project-messpro",
  },
  // 07 · Campus AI & Enterprise Systems
  {
    index: 7,
    id: "enterprise-campus",
    side: "left",
    date: "2026 / PRESENT",
    yearNumber: "PRESENT",
    title: "Enterprise Architecture & Campus AI Systems",
    headline: "University Attendance Automation, .NET C# & Flutter",
    narrative:
      "Architected UET's automated class session and weekly timetable schedule organizer with dynamic QR attendance verification, collision detection, and N-tier architecture in .NET C# and Entity Framework, alongside freelance agency marketing automation in Flutter.",
    breakthrough:
      "Enterprise architecture is about long-term maintainability: decoupled layers and strict schema contracts allow systems to scale across years.",
    skills: [
      { name: "Flutter", icon: "flutter" },
      { name: ".NET C#", icon: "dotnet" },
      { name: "Azure", icon: "azure" },
      { name: "PostgreSQL", icon: "postgresql" },
    ],
    milestone: { label: "Enterprise Scale", name: "Campus Attendance & Schedule System" },
    deepLink: "/projects#project-uet-attendance",
  },
];

// ============================================================================
// MICRO-WIDGET 0: ORIGIN IGNITION BEACON
// ============================================================================
function OriginDotWidget({ active }: { active: boolean }) {
  return (
    <div className="micro-widget origin-dot-widget font-mono">
      <div className="widget-header">
        <span className="widget-sub">GENESIS PULSE</span>
        <span className="widget-pill">{active ? "ACTIVE CORE" : "DORMANT"}</span>
      </div>
      <div className="origin-visual">
        <div className={`origin-node ${active ? "is-ignited" : ""}`}>
          <div className="origin-core" />
          <div className="origin-ring-1" />
          <div className="origin-ring-2" />
        </div>
        <div className="origin-label">
          {active ? "⚡ Genesis Ignited · Journey Initialized" : "Standing at Zero Point"}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MICRO-WIDGET 1: WEB TRIO DOM INSPECTOR
// ============================================================================
function WebTrioWidget() {
  const [activeTab, setActiveTab] = useState<"dom" | "box">("dom");

  return (
    <div className="micro-widget web-trio-widget font-mono">
      <div className="widget-header">
        <span className="widget-sub">DOM TREE &amp; BOX MODEL</span>
        <div className="widget-mini-tabs">
          <button
            type="button"
            className={`mini-tab-btn${activeTab === "dom" ? " is-active" : ""}`}
            onClick={() => setActiveTab("dom")}
          >
            DOM Tree
          </button>
          <button
            type="button"
            className={`mini-tab-btn${activeTab === "box" ? " is-active" : ""}`}
            onClick={() => setActiveTab("box")}
          >
            Box Model
          </button>
        </div>
      </div>
      {activeTab === "dom" ? (
        <div className="dom-tree-preview">
          <div className="dom-node root">&lt;body&gt;</div>
          <div className="dom-node-indent">
            <span className="dom-branch">├──</span>
            <span className="dom-node tag">&lt;header.nav&gt;</span>
            <span className="dom-status">flexbox</span>
          </div>
          <div className="dom-node-indent">
            <span className="dom-branch">├──</span>
            <span className="dom-node tag">&lt;main.grid&gt;</span>
            <span className="dom-status">2-col layout</span>
          </div>
          <div className="dom-node-indent">
            <span className="dom-branch">└──</span>
            <span className="dom-node tag">&lt;canvas#stream&gt;</span>
            <span className="dom-status ok">60fps</span>
          </div>
        </div>
      ) : (
        <div className="box-model-preview">
          <div className="box-layer margin">
            <span className="box-tag">margin: 16px</span>
            <div className="box-layer border">
              <span className="box-tag">border: 1px var(--line)</span>
              <div className="box-layer padding">
                <span className="box-tag">padding: 12px</span>
                <div className="box-layer content">
                  <span className="box-content-tag">content: stateful UI</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MICRO-WIDGET 2: MEMORY BLOCKS (STACK / HEAP CELL INSPECTOR)
// ============================================================================
function MemoryBlocksWidget() {
  const [activeCell, setActiveCell] = useState<number | null>(null);

  const cells = [
    { type: "stack", addr: "0x7ffe00", label: "int id = 101", bytes: "4B" },
    { type: "stack", addr: "0x7ffe04", label: "double price", bytes: "8B" },
    { type: "stack", addr: "0x7ffe0c", label: "Medicine* ptr", bytes: "8B", target: "0x10f8" },
    { type: "heap", addr: "0x10f8", label: "*ptr (allocated in RAM)", bytes: "32B" },
  ];

  return (
    <div className="micro-widget memory-widget font-mono">
      <div className="widget-header">
        <span className="widget-sub">RAM STACK &amp; HEAP INSPECTOR</span>
        <span className="widget-pill">64-BIT ALIGNED</span>
      </div>
      <div className="memory-row">
        {cells.map((c, i) => (
          <div
            key={i}
            className={`memory-block-cell ${c.type} ${activeCell === i ? "is-hovered" : ""}`}
            onMouseEnter={() => setActiveCell(i)}
            onMouseLeave={() => setActiveCell(null)}
          >
            <div className="cell-addr">{c.addr}</div>
            <div className="cell-type">{c.type.toUpperCase()}</div>
            <div className="cell-bytes">{c.bytes}</div>
          </div>
        ))}
      </div>
      <div className="memory-readout">
        {activeCell !== null ? (
          <span>
            {cells[activeCell].addr}: <span style={{ color: "var(--signal)" }}>{cells[activeCell].label}</span>
          </span>
        ) : (
          <span>Hover cell to inspect pointer dereference</span>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// MICRO-WIDGET 3: DATABASE SCHEMA & RELATIONAL JOIN
// ============================================================================
function DatabaseSchemaWidget() {
  return (
    <div className="micro-widget db-schema-widget font-mono">
      <div className="widget-header">
        <span className="widget-sub">RELATIONAL SCHEMA INTEGRITY</span>
        <span className="widget-pill-signal">3NF NORMALIZED</span>
      </div>
      <div className="db-tables-row">
        <div className="db-mini-table">
          <div className="db-table-title">VOTERS [PK]</div>
          <div className="db-col key">id: INT (PK)</div>
          <div className="db-col">voter_hash: VARCHAR</div>
          <div className="db-col">has_voted: BOOLEAN</div>
        </div>
        <div className="db-join-arrow">
          <span className="join-line" />
          <span className="join-lbl">1 : N</span>
        </div>
        <div className="db-mini-table">
          <div className="db-table-title">BALLOTS [FK]</div>
          <div className="db-col key">ballot_id: INT (PK)</div>
          <div className="db-col key">voter_ref: INT (FK)</div>
          <div className="db-col">tamper_hash: SHA256</div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MICRO-WIDGET 4: HEAP ROUTING GRAPH (FASTGO DIJKSTRA PATH)
// ============================================================================
function HeapPathWidget() {
  return (
    <div className="micro-widget heap-widget font-mono">
      <div className="widget-header">
        <span className="widget-sub">DIJKSTRA PRIORITY QUEUE</span>
        <span className="heap-depth-badge">HEAP DEPTH: 4 · NO STL</span>
      </div>
      <svg className="graph-path-svg" viewBox="0 0 240 50">
        <path
          d="M 20 25 L 80 12 L 140 38 L 220 25"
          fill="none"
          stroke="var(--line)"
          strokeWidth="2"
        />
        <path
          d="M 20 25 L 80 12 L 140 38 L 220 25"
          fill="none"
          stroke="var(--signal)"
          strokeDasharray="4 4"
          className="animated-path"
          strokeWidth="2"
        />
        <circle cx="20" cy="25" r="4.5" fill="var(--signal)" />
        <circle cx="80" cy="12" r="4" fill="var(--surface-2)" stroke="var(--signal)" strokeWidth="1.5" />
        <circle cx="140" cy="38" r="4" fill="var(--surface-2)" stroke="var(--signal)" strokeWidth="1.5" />
        <circle cx="220" cy="25" r="5" fill="var(--signal)" />
      </svg>
      <div className="graph-stats">
        <span>SRC: Depot_A</span>
        <span style={{ color: "var(--signal)" }}>MIN-PATH CONFIRMED</span>
        <span>DST: Zone_F</span>
      </div>
    </div>
  );
}

// ============================================================================
// MICRO-WIDGET 5: REAL-TIME PACKET ROUTING & WEBRTC MESH
// ============================================================================
function PacketRouteWidget() {
  return (
    <div className="micro-widget packet-route-widget font-mono">
      <div className="widget-header">
        <span className="widget-sub">SOCKETIO &amp; WEBRTC MESH</span>
        <span className="widget-pill-signal">&lt; 50ms LATENCY</span>
      </div>
      <div className="packet-track-row">
        <div className="packet-endpoint">Peer A</div>
        <div className="packet-wire">
          <span className="wire-signal-pulse" />
          <span className="wire-label">STUN / WebSockets</span>
        </div>
        <div className="packet-endpoint hub">Flask-SocketIO</div>
        <div className="packet-wire">
          <span className="wire-signal-pulse reverse" />
          <span className="wire-label">P2P Mesh</span>
        </div>
        <div className="packet-endpoint">Peer B</div>
      </div>
    </div>
  );
}

// ============================================================================
// MICRO-WIDGET 6: LOAD BALANCER & PACKET FLOW PIPELINE
// ============================================================================
function LoadBalancerWidget() {
  return (
    <div className="micro-widget load-balancer-widget font-mono">
      <div className="widget-header">
        <span className="widget-sub">DUAL-HOSTEL TRAFFIC</span>
        <span className="packet-count-badge">2000 REQ/S · 200 OK</span>
      </div>
      <div className="lb-pipeline">
        <div className="lb-node client">Client</div>
        <div className="lb-arrow">→</div>
        <div className="lb-node nginx">Nginx</div>
        <div className="lb-arrow">→</div>
        <div className="lb-cluster">
          <div className="lb-subnode">Hostel 1</div>
          <div className="lb-subnode">Hostel 2</div>
        </div>
        <div className="lb-arrow">→</div>
        <div className="lb-node redis">Redis</div>
      </div>
    </div>
  );
}

// ============================================================================
// MICRO-WIDGET 7: QR BEACON & VERIFIED STATE PILL
// ============================================================================
function QrBeaconWidget() {
  const [verified, setVerified] = useState(true);

  return (
    <div className="micro-widget qr-widget font-mono">
      <div className="widget-header">
        <span className="widget-sub">AI ATTENDANCE SYSTEM</span>
        <span style={{ color: "var(--signal)" }}>ECDSA VERIFIED</span>
      </div>
      <div className="qr-state-row">
        <div
          className="qr-mini-badge"
          onClick={() => setVerified(!verified)}
          title="Click to test signature verification"
        >
          <div className="qr-pattern" />
          <div className="qr-scanline" />
        </div>
        <div className="qr-state-pill">
          <span className="pulse-led" />
          <span>{verified ? "SESSION VALIDATED · 0.12s" : "VERIFYING SIGNATURE..."}</span>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// STATION CARD COMPONENT
// ============================================================================
function StationCard({
  station,
  isActive,
  isPast,
}: {
  station: StationData;
  isActive: boolean;
  isPast: boolean;
}) {
  return (
    <article
      id={`station-${station.id}`}
      className={`station-card side-${station.side} ${isActive ? "is-active" : ""} ${isPast ? "is-past" : ""}`}
    >
      <div className="station-card-inner">
        {/* Card Header: Year tag + Branch port */}
        <div className="card-top-row font-mono">
          <span className="station-date-tag">
            <span className="date-dot" />
            {station.date}
          </span>
          <span className="station-index">
            0{station.index + 1} / 0{STATIONS.length}
          </span>
        </div>

        {/* Title & Headline */}
        <h3 className="station-title font-sans">{station.title}</h3>
        <div className="station-headline font-mono">{station.headline}</div>

        {/* Rich Narrative Journey */}
        <p className="station-narrative font-body">{station.narrative}</p>

        {/* Architectural Breakthrough Box */}
        {station.breakthrough && (
          <div className="station-breakthrough-callout">
            <span className="breakthrough-quote-symbol" aria-hidden="true">
              “
            </span>
            <div className="breakthrough-callout-body">
              <span className="breakthrough-callout-label font-mono">
                ENGINEERING BREAKTHROUGH
              </span>
              <p className="breakthrough-callout-text">{station.breakthrough}</p>
            </div>
          </div>
        )}

        {/* Micro-Widget */}
        <div className="station-widget-wrap">
          {station.index === 0 && <OriginDotWidget active={isActive} />}
          {station.index === 1 && <WebTrioWidget />}
          {station.index === 2 && <MemoryBlocksWidget />}
          {station.index === 3 && <DatabaseSchemaWidget />}
          {station.index === 4 && <HeapPathWidget />}
          {station.index === 5 && <PacketRouteWidget />}
          {station.index === 6 && <LoadBalancerWidget />}
          {station.index === 7 && <QrBeaconWidget />}
        </div>

        {/* Skill Pills */}
        {station.skills.length > 0 && (
          <div className="station-skills-row font-mono">
            {station.skills.map((s) => (
              <span key={s.name} className="station-skill-pill">
                <span className="skill-icon-frame">
                  <SkillIcon name={s.icon} />
                </span>
                <span>{s.name}</span>
              </span>
            ))}
          </div>
        )}

        {/* Milestone Box & Deep Link */}
        <div className="station-footer font-mono">
          <div className="milestone-box">
            <span className="milestone-lbl">{station.milestone.label}</span>
            <span className="milestone-name">{station.milestone.name}</span>
          </div>
          <Link href={station.deepLink} className="station-deep-link" data-cursor="hover">
            <span>Full Engineering Log</span>
            <span className="arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}

// ============================================================================
// MAIN ROUTE SPINE COMPONENT
// ============================================================================
export default function RouteSpine() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const beadRef = useRef<SVGGElement>(null);
  const [activeStationIndex, setActiveStationIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const CX = 400; // Centerline

  // Compute smooth cubic Bézier spline branching through 8 stations
  // 0: Center (y: 180)
  // 1: Left   (y: 900)
  // 2: Right  (y: 1720)
  // 3: Left   (y: 2540)
  // 4: Right  (y: 3360)
  // 5: Left   (y: 4180)
  // 6: Right  (y: 5000)
  // 7: Left   (y: 5820)
  // Terminal lands at y: 6550
  const splinePathData = `
    M ${CX} 60
    L ${CX} 320
    C ${CX} 520, 240 700, 240 900
    C 240 1120, ${CX} 1300, ${CX} 1420
    C ${CX} 1540, 560 1600, 560 1720
    C 560 1940, ${CX} 2120, ${CX} 2240
    C ${CX} 2360, 240 2420, 240 2540
    C 240 2760, ${CX} 2940, ${CX} 3060
    C ${CX} 3180, 560 3240, 560 3360
    C 560 3580, ${CX} 3760, ${CX} 3880
    C ${CX} 4000, 240 4060, 240 4180
    C 240 4400, ${CX} 4580, ${CX} 4700
    C ${CX} 4820, 560 4880, 560 5000
    C 560 5220, ${CX} 5400, ${CX} 5520
    C ${CX} 5640, 240 5700, 240 5820
    C 240 6050, ${CX} 6300, ${CX} 6550
  `;

  useEffect(() => {
    const container = containerRef.current;
    const path = pathRef.current;
    const bead = beadRef.current;
    if (!container || !path || !bead) return;

    const pathLength = path.getTotalLength();
    path.style.strokeDasharray = `${pathLength}`;
    path.style.strokeDashoffset = `${pathLength}`;

    // GSAP ScrollTrigger to scrub the route progress
    const st = ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.6,
      onUpdate: (self) => {
        const p = self.progress;
        setProgress(p);

        // Update stroke dashoffset
        const drawLength = pathLength * p;
        path.style.strokeDashoffset = `${pathLength - drawLength}`;

        // Move the courier bead along the path
        const point = path.getPointAtLength(Math.min(pathLength, Math.max(0, drawLength)));
        bead.setAttribute("transform", `translate(${point.x}, ${point.y})`);

        // Calculate active station index (0 to 7)
        const stIndex = Math.min(STATIONS.length - 1, Math.floor(p * STATIONS.length));
        setActiveStationIndex(stIndex);
      },
    });

    return () => {
      st.kill();
    };
  }, []);

  const activeStation = STATIONS[activeStationIndex];

  return (
    <RouteContext.Provider
      value={{
        progress,
        activeStation: activeStationIndex,
        totalStations: STATIONS.length,
      }}
    >
      <section
        id="journey"
        ref={containerRef}
        className="route-spine-container"
        aria-label="Interactive Route Spine Timeline"
      >
        {/* PERSISTENT HUD ANCHORS (STICKY) */}
        <div className="route-hud-overlay" aria-hidden="true">
          {/* Top-Left Chapter Ticker */}
          <div className="route-hud-ticker font-mono">
            <span className="ticker-pulse-dot" />
            <span className="ticker-index">
              0{activeStationIndex + 1}/0{STATIONS.length}
            </span>
            <span className="ticker-sep">·</span>
            <span className="ticker-title">{activeStation.title}</span>
          </div>

          {/* Top-Right Giant Year Odometer */}
          <div className="route-hud-odometer font-sans">
            <div key={activeStation.yearNumber} className="odometer-number">
              {activeStation.yearNumber}
            </div>
          </div>
        </div>

        {/* CENTRAL ROUTE SPINE SVG */}
        <div className="route-svg-track" aria-hidden="true">
          <svg
            className="route-spine-svg"
            viewBox="0 0 800 6600"
            preserveAspectRatio="none"
            fill="none"
          >
            {/* Background inactive line */}
            <path
              d={splinePathData}
              stroke="var(--line)"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Foreground Signal Progress line */}
            <path
              ref={pathRef}
              d={splinePathData}
              stroke="var(--signal)"
              strokeWidth="2.5"
              strokeLinecap="round"
              filter="drop-shadow(0 0 8px rgba(77, 240, 180, 0.45))"
            />

            {/* Glowing Traveling Courier Bead */}
            <g ref={beadRef} transform="translate(400, 60)">
              {/* Outer soft aura */}
              <circle r="16" fill="rgba(77, 240, 180, 0.12)" />
              {/* Mid glow ring */}
              <circle r="8" fill="rgba(77, 240, 180, 0.3)" />
              {/* Core beacon */}
              <circle r="4" fill="var(--signal)" />
            </g>
          </svg>
        </div>

        {/* ALTERNATING STATIONS STREAM */}
        <div className="route-stations-wrapper">
          {STATIONS.map((station, idx) => {
            const isActive = idx === activeStationIndex;
            const isPast = idx < activeStationIndex;

            return (
              <div
                key={station.id}
                className={`station-row-slot slot-${station.side}`}
              >
                <StationCard
                  station={station}
                  isActive={isActive}
                  isPast={isPast}
                />
              </div>
            );
          })}
        </div>

        {/* TERMINAL STATE / GRAND FINALE ANCHOR */}
        <div className="route-terminal-port" aria-hidden="true">
          <div className="terminal-beacon">
            <span className="terminal-pip" />
            <span className="terminal-label font-mono">CIRCUIT DESTINATION REACHED</span>
          </div>
        </div>
      </section>
    </RouteContext.Provider>
  );
}
