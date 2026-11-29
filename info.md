# Abdul Manan — Comprehensive Engineer Profile & Portfolio Archive

> **Positioning**: Systems Architect & Full-Stack Engineer  
> **Location**: Lahore / Kala Shah Kaku, Pakistan (PKT, UTC+5)  
> **Email**: [manan12345ch@gmail.com](mailto:manan12345ch@gmail.com)  
> **GitHub**: [github.com/Abdul-Manan-PG](https://github.com/Abdul-Manan-PG)  
> **LinkedIn**: [linkedin.com/in/abdul-manan-pg](https://www.linkedin.com/in/abdul-manan-pg/)  
> **WhatsApp**: [+92 326 1678545](https://wa.me/923261678545)  
> **Instagram**: [@___manannn](https://www.instagram.com/___manannn)  
> **Primary Live Deployment**: [messpro.duckdns.org](https://messpro.duckdns.org)  

---

## 1. Executive Summary & Philosophy

Abdul Manan is a Systems Architect and Full-Stack Engineer who builds high-performance, fault-tolerant software systems and delivers them to real users. His engineering ethos is grounded in **proof over adjectives**: shipped production systems, verifiable scale metrics, zero-dependency algorithmic implementations, and playable computer science laboratories.

> *"You get the whole cycle from one engineer: architecture, code, deployment, scale. I build systems that survive real users."*

Starting in May 2024 from absolute zero (a pre-engineering student who had never opened a terminal or written a single line of code), he compressed years of computer science fundamentals and systems engineering into a rapid, disciplined 30-month trajectory. Today, he architects distributed multi-tier applications, low-level algorithms without standard library dependencies, custom firewalls, real-time socket meshes, and enterprise cloud infrastructure.

### Core Verified Metrics
* **600+ Active Users**: Serving real university residents daily on the MessPro platform across 2 operational hostels at UET New Campus, Kala Shah Kaku.
* **2,000+ Tested Capacity**: High-concurrency load-tested architecture with Nginx reverse proxy load balancing and Redis caching.
* **17 Systems Shipped**: Spanning low-level x86 Assembly, zero-STL C++ engines, hardened PERN/MERN production stacks, .NET C# enterprise backends, and Flutter mobile applications.
* **4 Playable CS Labs**: Live browser-based simulations demonstrating binary search, pointer memory management, BIOS interrupts, and A* heuristic pathfinding.

---

## 2. Technical Skills Matrix

Abdul Manan’s technical repertoire spans low-level metal, data structures, network protocols, modern web frameworks, and cloud orchestration.

### 2.1 Programming Languages
| Language | Focus & Application Areas | Representative Evidence |
| :--- | :--- | :--- |
| **C++** | High-performance systems, zero-STL algorithms, manual memory allocation, pointers, object hierarchies. | FastGo Logistics Engine, E-Voting System, Pharmacy Inventory |
| **C# (.NET)** | Enterprise N-tier architecture, Entity Framework, backend microservices, API contracts. | University Attendance & Timetable Organizer |
| **Python** | Algorithmic logic, network sockets, heuristic AI solvers, computer vision, security firewalls. | ChatGo, DoS/DDoS Firewall, AI Puzzle Solver, Number Guesser |
| **TypeScript** | Type-safe web systems, strict API contracts, frontend component architecture. | MessPro Frontend, Portfolio Web Engine |
| **JavaScript (ES6+)** | DOM manipulation, asynchronous event loops, real-time frontend integration. | FastGo Dashboard, Vanilla Calculators, Web Clones |
| **x86 Assembly** | Direct hardware programming, CPU register manipulation, BIOS video and timer interrupts. | Snake Game in Assembly |

### 2.2 Backend & Real-Time Engineering
| Technology | Core Competencies |
| :--- | :--- |
| **Node.js & Express** | Asynchronous I/O, middleware pipelines, authentication, RESTful API design. |
| **.NET C#** | N-tier enterprise architectures, Entity Framework ORM, SQL Server data layer. |
| **Flask** | Lightweight microservices, event-driven socket integration, Python backend APIs. |
| **Crow (C++)** | Ultra-low-overhead C++ REST API serving real-time simulation telemetry. |
| **WebSockets & Socket.IO** | Sub-50ms bidirectional message streams, room-based multiplexing, heartbeat presence detection. |
| **WebRTC** | Peer-to-peer audio and video media mesh, STUN session negotiation. |

### 2.3 Databases & In-Memory Stores
| Store | Type | Architectural Use Case |
| :--- | :--- | :--- |
| **PostgreSQL** | Relational SQL | Hardened PERN security apps, AI heuristic state spaces, parking management. |
| **SQL Server** | Enterprise Relational | 3NF normalized relational schemas, ACID transactions, E-Voting, Game Store. |
| **MongoDB** | Document Store | High-throughput multi-hostel schemas, nested billing documents in MessPro. |
| **Redis** | In-Memory Cache | Session persistence, token invalidation, sub-millisecond query caching. |
| **SQLite** | Embedded Relational | Fast local persistence for FastGo simulation runs and ChatGo message store. |

### 2.4 Frontend & Mobile
| Framework / Tool | Usage & Scope |
| :--- | :--- |
| **React** | Component lifecycle, custom hooks, virtual DOM optimization, state management. |
| **Next.js** | Turbopack compilation, Partial Prefetching (PPR), server/client components, static optimization. |
| **Flutter** | Cross-platform mobile development (Android/iOS), dynamic QR code scanning, background daemons. |
| **Tailwind CSS** | Utility-first responsive design, modern dark-mode aesthetic, design systems. |
| **HTML5 & CSS3** | Semantic structure, flexbox/grid architectures, CSS animations, responsive viewports. |

### 2.5 Cloud, Infrastructure & Security
| Tool / Platform | Application |
| :--- | :--- |
| **AWS (EC2)** | Cloud provisioning, production server deployment, elastic host configuration. |
| **Nginx** | Reverse proxy, SSL/TLS termination, upstream load balancing across app instances. |
| **Docker** | Containerization, environment isolation, multi-service Docker Compose setups. |
| **Linux (Ubuntu/Debian)** | Server administration, shell scripting, network diagnostics, attack payload simulations. |
| **Information Security** | SQL injection defense, CSRF mitigation, XSS sanitization, rate-limiting DoS firewalls. |
| **Git & GitHub Actions** | Branch strategies, semantic commit histories, continuous integration workflows. |
| **Azure & VPS** | Cloud project hosting and virtual private server deployments. |

---

## 3. Flagship Projects Deep Dive

### 3.1 MessPro — Residential Hostel Management SaaS
* **Role**: Team Lead & Systems Architect
* **Period**: May 2026 – September 2026
* **Status**: In Active Production ([messpro.duckdns.org](https://messpro.duckdns.org)) · Private Repository
* **Stack**: MongoDB, Express, React, Node.js, TypeScript, Tailwind CSS, Redis, Nginx, AWS EC2, Docker, WebSockets
* **Impact & Scale**:
  * Deployed in production serving **600+ real university residents** across 2 hostels at UET New Campus, Kala Shah Kaku.
  * Load-tested to handle **2,000+ concurrent active sessions** under heavy traffic spikes without latency degradation.
  * Automated hostel mess registration, daily meal billing, room allotment, dispute logging, and gate passes.
* **System Architecture**:
  * **Client Tier**: React SPA with TypeScript and Tailwind CSS, maintaining persistent WebSocket channels for instant notifications.
  * **Edge / Ingress**: Nginx reverse proxy on AWS EC2 handling SSL termination, static caching, and round-robin load balancing.
  * **Application Tier**: Clustered Node.js/Express service instances with stateless JWT session management.
  * **Cache & Memory**: Redis cluster caching frequent database reads (menus, attendance, active status) and tracking active socket connections.
  * **Data Layer**: MongoDB document store with schema validation, indexing, and transactional billing consistency.

### 3.2 FastGo Logistics Simulation Engine (SmartShip)
* **Period**: September 2025 – January 2026
* **Repository**: [github.com/Abdul-Manan-PG/FastGo](https://github.com/Abdul-Manan-PG/FastGo)
* **Stack**: C++ (Zero STL), Crow C++, SQLite, JavaScript, React
* **Engineering Highlights**:
  * **Zero STL Implementation**: Implemented all fundamental data structures entirely from scratch in raw C++ without using the C++ Standard Template Library (`std::vector`, `std::map`, `std::priority_queue` were completely prohibited).
  * **Dynamic Dijkstra Algorithm**: Evaluates shortest delivery paths over dynamic weighted city graph topologies with real-time dynamic rerouting when road closures or traffic congestion are injected.
  * **Custom Priority Max-Heap**: Binary max-heap built from scratch that sorts and extracts parcels based on strict deadline urgency.
  * **Quadratic Probing Hash Table**: Open-addressing collision-resistant hash table for instant parcel metadata lookup.
  * **C++ Crow REST Server**: Integrated Crow web micro-framework to expose graph nodes, vehicle coordinates, and queue depths over HTTP.
  * **Telemetry Visualizer**: Interactive JavaScript/React dashboard rendering delivery truck movements across city nodes.

### 3.3 ChatGo — Real-Time Chat & Voice Platform
* **Period**: September 2025 – January 2026
* **Repository**: [github.com/Abdul-Manan-PG/Computer_Networks_project_chatting_application_python](https://github.com/Abdul-Manan-PG/Computer_Networks_project_chatting_application_python)
* **Stack**: Python, Flask, Flask-SocketIO, WebRTC, SQLite
* **Engineering Highlights**:
  * **Low-Latency Transport**: Bidirectional WebSocket communication via Flask-SocketIO achieving sub-50ms message delivery.
  * **Room Multiplexing**: Dynamic room-based socket broadcast for 1-on-1 private DMs and multi-user group channels.
  * **Presence Engine**: Heartbeat ping/pong mechanisms tracking online, idle, and disconnected client states.
  * **WebRTC Peer-to-Peer Media Mesh**: Integrated browser audio/video calling using direct peer connections negotiated via STUN servers.
  * **Network Resilience**: Tested across physical hardware machines on local subnets to ensure packet reliability.

---

## 4. Complete Catalog of Projects (17 Systems)

| # | Project Name | Category | Period | Tech Stack | Key Architectural Achievement | Source / Link |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| **01** | **MessPro Platform** | Flagship | May 2026 – Sep 2026 | MongoDB, Express, React, Node, Redis, Nginx, AWS, Docker | 600+ live students, 2000+ capacity, Nginx load-balanced EC2 cluster. | [Live Site](https://messpro.duckdns.org) |
| **02** | **FastGo Logistics Engine** | Flagship | Sep 2025 – Jan 2026 | C++ (Zero STL), Crow, SQLite, JavaScript, React | Dynamic Dijkstra, custom max-heap & quadratic hash table from scratch. | [GitHub](https://github.com/Abdul-Manan-PG/FastGo) |
| **03** | **ChatGo Voice & Chat** | Flagship | Sep 2025 – Jan 2026 | Python, Flask, Socket.IO, WebRTC, SQLite | Sub-50ms WebSockets, presence tracking, WebRTC P2P audio/video calling. | [GitHub](https://github.com/Abdul-Manan-PG/Computer_Networks_project_chatting_application_python) |
| **04** | **Hardened PERN App** | Security | Feb 2026 – May 2026 | PostgreSQL, Express, React, Node, Linux, Docker | Deep defense against SQL injection, CSRF, XSS, and session hijacking. | [GitHub](https://github.com/Abdul-Manan-PG/Security_Project) |
| **05** | **DoS/DDoS Firewall** | Security | Feb 2026 – May 2026 | Python, Linux, PostgreSQL, Express, React, Node | Client connection rate-limiting, volumetric burst interception & IP quarantine. | [GitHub](https://github.com/Abdul-Manan-PG/Security_Project) |
| **06** | **UET Attendance System** | Enterprise | Sep 2026 – Present | Flutter, .NET (C#), Entity Framework, Azure | Multi-tier enterprise backend, teacher scheduling, dynamic QR attendance. | Private |
| **07** | **AutoSMS Agency App** | Mobile | May 2026 – Sep 2026 | Flutter | Marketing agency automation, multi-SIM rotation, batch SMS daemon. | Private |
| **08** | **AI Puzzle Solver** | Heuristic AI | Feb 2026 – May 2026 | Next.js, Python, PostgreSQL | A* search, Greedy Best-First, Iterative Deepening, Minimax visualizer. | [GitHub](https://github.com/Abdul-Manan-PG/AI-Mid-Project) |
| **09** | **AI Parking System** | Computer Vision | Feb 2026 – May 2026 | Next.js, Python, PostgreSQL | Vision-based occupancy detection, slot allocation heuristics, admin portal. | Private |
| **10** | **Assembly Snake Game** | Low-Level | Feb 2026 – Mar 2026 | x86 Assembly | Zero standard libraries; direct VGA video interrupts (`INT 10h`) and timer ticks (`INT 1Ah`). | Private |
| **11** | **Cryptographic E-Voting** | OOP / Systems | Feb 2025 – May 2025 | C++, SQL Server, React | Strict OOP hierarchy, tamper-resistant cryptographic tally hashing. | [GitHub](https://github.com/Abdul-Manan-PG/E-voting-System-Project-OOP) |
| **12** | **Game Store Platform** | Full-Stack | Feb 2025 – May 2025 | React, Tailwind, Python, SQL Server | Normalized 3NF SQL schema, category filters, dynamic cart state. | [GitHub](https://github.com/Abdul-Manan-PG/Game-Store-website) |
| **13** | **LeetCode Problem Solutions** | DSA | Jun 2025 – Aug 2025 | C++, Python, Git, GitHub Actions | Hundreds of evaluated algorithms across DP, trees, graphs, heaps, and arrays. | [GitHub](https://github.com/Abdul-Manan-PG/Leet_Code_Problems) |
| **14** | **Pharmacy Inventory System**| Systems | Sep 2024 – Jan 2025 | C++ | Pointers, dynamic memory management, formatted file I/O persistence. | Private |
| **15** | **Number Guessing Game** | Logic | Sep 2024 – Jan 2025 | Python | Binary search algorithm analysis, terminal state machine, score tracking. | Private |
| **16** | **Responsive Web Calculator**| Frontend | Jun 2024 | HTML5, CSS3, JavaScript | Pure vanilla DOM events, responsive CSS grid, calculation engine. | Private |
| **17** | **Netflix & Spotify Clones** | Frontend | Jun 2024 | HTML5, CSS3, JavaScript, Git | Pixel-perfect UI reproductions, responsive media queries, private repo practice. | Private |

---

## 5. The 17-Chapter Engineering Journey

Abdul Manan’s journey is documented as a chronological git-commit log showing the continuous accumulation of engineering capability:

```
[May 2024: Zero] ──► [Jun 2024: Web Trio] ──► [Sep 2024: Python Logic] ──► [Nov 2024: C++ Pointers]
         │
         ▼
[Feb 2025: OOP Systems] ──► [Mar 2025: SQL 3NF] ──► [Apr 2025: React] ──► [Jun 2025: Deep DSA]
         │
         ▼
[Sep 2025: FastGo & Networks] ──► [Feb 2026: Assembly & Security] ──► [May 2026: MessPro AWS Scale]
         │
         ▼
[Present: Enterprise .NET & AI Systems]
```

### Chapter 01: Zero (May 2024)
* **Commit**: `init: pre-engineering student, no code yet`
* **Focus**: Starting from absolute zero with no background in computing. Overcoming the intimidation of terminal environments and committing to the foundational path of software engineering.
* **Breakthrough**: Every engineer begins at zero; the only difference is the willingness to embrace the steep learning curve.

### Chapter 02: The Web Trio (June 2024)
* **Commit**: `feat: html, css, javascript, website and internet basics`
* **Focus**: Learning DNS resolution, HTTP request-response cycles, browser DOM parsing, HTML5 semantic structure, and modern CSS3 layouts. Practiced by constructing clones of Netflix and Spotify.
* **Breakthrough**: Web applications are state transformed into interactive visual structures.

### Chapter 03: Decision Making & Loops (September – November 2024)
* **Commit**: `feat: decision making, conditional logic, loops`
* **Focus**: Transitioned from markup to programmatic computation in Python. Boolean algebra, truth tables, conditional branching (`if-elif-else`), and looping algorithms. Built terminal simulation scripts and guessing games.
* **Breakthrough**: Algorithms begin with decision trees: every complex system is a sequence of simple conditions executed with relentless speed.

### Chapter 04: Functions, Pointers & Memory (November 2024 – January 2025)
* **Commit**: `feat: functions, pointers, memory addressing, dynamic allocation`
* **Focus**: Deep dive into C++ down to the silicon. Physical RAM addresses, pointer dereferencing, stack vs. heap memory allocation, memory leaks, and pointer arithmetic. Built the Pharmacy Inventory System using file I/O persistence.
* **Breakthrough**: High-level code is an illusion; memory is physical contiguous hardware that you either master or crash.

### Chapter 05: Object-Oriented Programming (February – March 2025)
* **Commit**: `feat: oop, encapsulation, inheritance, polymorphism, abstract classes`
* **Focus**: Modeling enterprise domain logic in C++. Encapsulation, protected access modifiers, inheritance trees, virtual methods, runtime polymorphism, and interface abstraction. Engineered the Cryptographic E-Voting System.
* **Breakthrough**: Object-Oriented Design is not about grouping functions—it is about establishing immutable invariants and enforcing architectural boundaries.

### Chapter 06: Database Systems & SQL Server (March – April 2025)
* **Commit**: `feat: relational databases, normalization, sql server, acid transactions`
* **Focus**: Relational schema design, entity relationship diagrams (ERD), Boyce-Codd / 3rd Normal Form (3NF), primary/foreign key constraints, B-Tree indexes, and ACID transaction guarantees. Built the Game Store database backend.
* **Breakthrough**: An application is only as resilient as the schema enforcing its relational integrity.

### Chapter 07: Component Architecture with React (April – May 2025)
* **Commit**: `feat: react component lifecycle, virtual dom, hooks, state management`
* **Focus**: Declarative UI paradigms, JSX compilation, reconciliation algorithms, unidirectional data flow, custom hooks, and Tailwind CSS design tokens. Bridged C++ and Python backends with modern React clients.
* **Breakthrough**: Declarative components eliminate imperative DOM fragility by treating the interface as a pure function of state.

### Chapter 08: Data Structures & Algorithms (June – August 2025)
* **Commit**: `feat: dsa, binary trees, heaps, graphs, dynamic programming, leetcode`
* **Focus**: Algorithmic rigor. Implemented linked lists, doubly linked lists, binary search trees, AVL trees, max/min heaps, graph representations (adjacency lists/matrices), BFS, DFS, and dynamic programming memoization. Solved and evaluated hundreds of LeetCode challenges.
* **Breakthrough**: Choosing the correct data structure transforms an $O(N^2)$ bottleneck into an $O(\log N)$ real-time operation.

### Chapter 09: ChatGo & Computer Networks (September 2025 – January 2026)
* **Commit**: `feat: socket programming, websockets, webrtc, tcp/ip stack, packet routing`
* **Focus**: OSI model, TCP handshakes, UDP packet framing, socket programming, Flask-SocketIO multiplexing, and WebRTC peer-to-peer audio/video streaming. Built ChatGo and validated across physical subnet nodes.
* **Breakthrough**: Distributed computing is managing network unreliability: timeouts, socket drops, and latency jitter must be anticipated by design.

### Chapter 10: FastGo & Algorithmic Systems (September 2025 – January 2026)
* **Commit**: `feat: dijkstra routing, zero-stl binary heap, quadratic hash table, simulation loop`
* **Focus**: Engine-level C++ development with zero standard library dependencies. Built a tick-based logistics simulation with dynamic Dijkstra rerouting around road closures, an urgency priority max-heap, and a custom quadratic-probing hash table.
* **Breakthrough**: Real engineering excellence lies in understanding the machinery thoroughly enough to build your own tools when standard libraries are insufficient.

### Chapter 11: Assembly & Computer Organization (February – March 2026)
* **Commit**: `feat: x86 assembly, registers, bios interrupts, hardware timer, memory segmentation`
* **Focus**: Programming the bare metal. CPU registers (EAX, EBX, ECX, EDX, ESI, EDI), segment offsets, stack frames, BIOS video services (`INT 10h`), and hardware timer ticks (`INT 1Ah`). Coded a fully interactive Snake game without runtime helpers.
* **Breakthrough**: Assembly removes every abstraction layer between your intent and the clock cycles of the microprocessor.

### Chapter 12: Information Security & DDoS Firewall (March – April 2026)
* **Commit**: `feat: sql injection prevention, csrf, xss, security hardening, python ddos firewall`
* **Focus**: Application defense and network penetration testing. Parameter validation, cryptographic password hashing, secure cookie rotation, and defensive middleware. Built a custom Python volumetric burst firewall and conducted live simulated attacks from Linux.
* **Breakthrough**: Security is not an afterthought or an add-on library; it is a foundational architectural posture.

### Chapter 13: AI Search & Heuristic Solvers (April – May 2026)
* **Commit**: `feat: a-star search, greedy best-first, iterative deepening, minimax, heuristics`
* **Focus**: Artificial Intelligence problem-solving in state spaces. Developed heuristic search engines comparing A*, Greedy Best-First, Iterative Deepening, and Minimax. Benchmarked node expansions and optimality using Manhattan vs. Euclidean heuristics.
* **Breakthrough**: Heuristics allow software to intelligently prune exponential state spaces and find optimal answers in finite time.

### Chapter 14: Applied AI & Parking Vision (May 2026)
* **Commit**: `feat: computer vision lot occupancy, heuristic vehicle slot allocation, next.js portal`
* **Focus**: Applied machine intelligence for smart city automation. Occupancy detection, predictive traffic bottleneck algorithms, automated vehicle placement, and transaction audits.
* **Breakthrough**: AI delivers real value when tied directly to operational databases and intuitive administrative interfaces.

### Chapter 15: MessPro in Production (May – August 2026)
* **Commit**: `feat: messpro production deployment, aws ec2, nginx load balancer, redis cache`
* **Focus**: Scaling a SaaS platform to production reality. Deployed MessPro on AWS EC2, configured Nginx upstream load balancing, integrated Redis caching, and led team sprints. Onboarded 600+ real students across 2 hostels.
* **Breakthrough**: Shipping code to production teaches lessons that local development never can: concurrency, data consistency, and user error handling under load.

### Chapter 16: Freelance Delivery — AutoSMS (August – September 2026)
* **Commit**: `feat: flutter client app, bulk sms automation, multi-sim dispatch, background daemons`
* **Focus**: Commercial freelance mobile engineering for marketing agency operations. Designed an Android Flutter app managing multi-SIM rotation, queue distribution, and background execution daemons.
* **Breakthrough**: Freelance client delivery requires balancing engineering elegance with rapid commercial turnaround and rock-solid usability.

### Chapter 17: Enterprise Systems & UET Attendance (September 2026 – Present)
* **Commit**: `feat: .net enterprise backend, entity framework, flutter dynamic qr verification, timetable engine`
* **Focus**: Designing institution-grade automation for the University of Engineering and Technology (UET). Built an N-tier .NET C# backend with Entity Framework and a Flutter mobile app utilizing cryptographically signed dynamic QR codes for fraud-proof attendance.
* **Breakthrough**: Enterprise architecture is about stability, compliance, and systems that operate seamlessly without human intervention.

---

## 6. Playable Computer Science Laboratories

On the `/journey` section of the portfolio, visitors can test 4 interactive, fully playable algorithmic engines built to demonstrate core computing principles:

1. **Interactive Number Guessing Lab (Python Binary Search)**
   * Demonstrates state feedback loops, bounds narrowing, and logarithmic search complexity ($O(\log N)$).
2. **Pointer & Memory Allocation Lab (C++ Metal)**
   * Allows users to allocate and free stack and heap blocks, inspect physical hex memory addresses (`0x7ffee...`), simulate pointer dereferencing, and observe memory leak states.
3. **Snake Game Lab (x86 Assembly Simulation)**
   * Simulates BIOS timer interrupts, register state changes, and 80x25 character grid coordinate calculations.
4. **AI Puzzle Solver Lab (Heuristic A\* Search)**
   * Allows users to shuffle an 8-puzzle board, select between A* Search, Greedy Search, and Iterative Deepening, and observe step-by-step state expansions with Manhattan distance metrics.

---

## 7. Portfolio Technical Architecture

The portfolio web application itself was custom-built to showcase these systems with ultra-high visual precision and 60fps performance:
* **Framework**: Next.js 16 (App Router with Turbopack).
* **Styling**: Vanilla CSS tokens in a unified **Graphite & Signal** palette (`#0A0C0F` graphite background, `#11151A` surfaces, `#242B34` hairlines, and `#4DF0B4` signal mint).
* **WebGL**: Single hardware-accelerated Three.js canvas in the Hero rendering a 26-node Systems Core Lattice with pointer parallax.
* **Route Spine**: Hardware-accelerated SVG cubic Bézier circuit spine with a traveling courier bead driven by scroll progress.
* **Responsiveness**: Formally tested and passing layout verification across 13 distinct viewport resolutions from 320px mobile to 1920px widescreen.
* **Auditing & Layout Gates**: Zero horizontal overflow, strict semantic accessibility tags, and WCAG AA contrast compliance.

---

## 8. Summary of Personal Coordinates

* **Legal Name**: Abdul Manan
* **Professional Title**: Systems Architect & Full-Stack Engineer
* **Education / Background**: University of Engineering & Technology (UET), Pre-Engineering to Software Engineering
* **Direct Communication**:
  * **Email**: [manan12345ch@gmail.com](mailto:manan12345ch@gmail.com)
  * **LinkedIn**: [linkedin.com/in/abdul-manan-pg](https://www.linkedin.com/in/abdul-manan-pg/)
  * **GitHub**: [github.com/Abdul-Manan-PG](https://github.com/Abdul-Manan-PG)
  * **WhatsApp**: [+92 326 1678545](https://wa.me/923261678545)
  * **Instagram**: [@___manannn](https://www.instagram.com/___manannn)
* **Status**: Open to select engineering roles, systems architecture contracts, and distributed backend opportunities.
