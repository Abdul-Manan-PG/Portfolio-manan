export type StoryFile = {
  name: string;
  lang: "sh" | "html" | "css" | "js" | "py" | "cpp" | "sql" | "tsx" | "asm" | "nginx" | "dart" | "cs";
  code: string;
};

export type StoryArtifact = "guess" | "pointer" | "snake" | "puzzle";

export interface ChapterCodeData {
  file: StoryFile;
  artifact?: StoryArtifact;
  shortCaption: string;
}

export const CHAPTER_CODE_MAP: Record<string, ChapterCodeData> = {
  zero: {
    file: {
      name: "genesis.sh",
      lang: "sh",
      code: "$ whoami\nabdul.manan\n$ echo 'Pre-engineering student. Zero lines of code.'\n$ git init engineering-journey\nInitialized empty Git repository in /home/manan/journey/.git/",
    },
    shortCaption: "May 2024. A pre-engineering student who knew nothing about computer science or coding.",
  },

  web: {
    file: {
      name: "index.html",
      lang: "html",
      code: "<!DOCTYPE html>\n<html lang=\"en\">\n  <head><title>Streaming UI Clone</title></head>\n  <body>\n    <main class=\"stream-hero\">\n      <h1>Unlimited movies, TV shows.</h1>\n      <button id=\"play-btn\" onclick=\"startStream()\">Play</button>\n    </main>\n  </body>\n</html>",
    },
    shortCaption: "Started with how websites and the internet work, then HTML, CSS and JavaScript, practiced by cloning interfaces like Netflix and Spotify.",
  },

  "decision-loops": {
    file: {
      name: "guess.py",
      lang: "py",
      code: "import random\n\ntarget = random.randint(1, 100)\nwhile True:\n    guess = int(input('Enter guess (1-100): '))\n    if guess == target:\n        print('Correct! Found target.')\n        break\n    elif guess < target:\n        print('Too low. Try higher.')\n    else:\n        print('Too high. Try lower.')",
    },
    artifact: "guess",
    shortCaption: "Python and decision making: conditions, boolean logic and loops, practiced in a number guessing game that runs in the terminal.",
  },

  "functions-pointers": {
    file: {
      name: "pharmacy.cpp",
      lang: "cpp",
      code: "#include <iostream>\n\nstruct Medicine {\n    int id;\n    double price;\n};\n\nvoid updatePrice(Medicine* ptr, double newPrice) {\n    // Direct memory dereference\n    if (ptr != nullptr) {\n        ptr->price = newPrice;\n    }\n}\n\nint main() {\n    Medicine med = {101, 14.50};\n    updatePrice(&med, 18.25);\n    return 0;\n}",
    },
    artifact: "pointer",
    shortCaption: "C++ functions, pointers and memory, and a pharmacy management system.",
  },

  oop: {
    file: {
      name: "evoting.cpp",
      lang: "cpp",
      code: "class Candidate {\nprivate:\n    int id;\n    int votes;\npublic:\n    Candidate(int id) : id(id), votes(0) {}\n    void castVote() { votes++; }\n    int getTally() const { return votes; }\n};\n\nclass VotingStation {\n    std::vector<Candidate> roster;\n    // Encapsulation and ballot integrity\n};",
    },
    shortCaption: "Object-oriented programming in C++, Python and JavaScript, applied in an E-voting system.",
  },

  "database-systems": {
    file: {
      name: "gamestore.sql",
      lang: "sql",
      code: "CREATE TABLE Games (\n    GameID INT PRIMARY KEY IDENTITY(1,1),\n    Title NVARCHAR(150) NOT NULL,\n    GenreID INT FOREIGN KEY REFERENCES Genres(GenreID),\n    Price DECIMAL(10,2) NOT NULL,\n    ReleaseDate DATE NOT NULL\n);\n\nCREATE INDEX IX_Games_Genre ON Games(GenreID);",
    },
    shortCaption: "Database systems and SQL, put to work in a game store backed by an SQL Server database.",
  },

  "react-frontend": {
    file: {
      name: "GameCatalog.tsx",
      lang: "tsx",
      code: "export function GameCatalog({ games }: { games: Game[] }) {\n  const [query, setQuery] = useState('');\n  const filtered = games.filter(g =>\n    g.title.toLowerCase().includes(query.toLowerCase())\n  );\n  return (\n    <div className=\"grid grid-cols-1 md:grid-cols-3 gap-6\">\n      {filtered.map(game => (\n        <GameCard key={game.id} item={game} />\n      ))}\n    </div>\n  );\n}",
    },
    shortCaption: "React and Tailwind CSS for the game store's frontend.",
  },

  dsa: {
    file: {
      name: "lca_tree.cpp",
      lang: "cpp",
      code: "struct TreeNode {\n    int val;\n    TreeNode *left, *right;\n    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}\n};\n\nTreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {\n    if (!root || root == p || root == q) return root;\n    TreeNode* L = lowestCommonAncestor(root->left, p, q);\n    TreeNode* R = lowestCommonAncestor(root->right, p, q);\n    return L && R ? root : (L ? L : R);\n}",
    },
    shortCaption: "A summer of data structures and algorithms, with LeetCode solutions collected in a GitHub repository.",
  },

  "chatgo-networks": {
    file: {
      name: "chat_server.py",
      lang: "py",
      code: "from flask import Flask\nfrom flask_socketio import SocketIO, emit, join_room\n\napp = Flask(__name__)\nsocketio = SocketIO(app, cors_allowed_origins=\"*\")\n\n@socketio.on('join')\ndef on_join(data):\n    join_room(data['room'])\n\n@socketio.on('send_message')\ndef on_msg(data):\n    emit('receive_message', data, to=data['room'])",
    },
    shortCaption: "Computer networks (TCP, UDP, layers) and ChatGo, a group chat app with Python, Flask and Socket.IO, run across different computers.",
  },

  "fastgo-dsa": {
    file: {
      name: "dijkstra_router.cpp",
      lang: "cpp",
      code: "struct Edge { int to; double weight; };\n\nstd::vector<double> dijkstra(int src, int V, const std::vector<std::vector<Edge>>& adj) {\n    std::vector<double> dist(V, INF);\n    CustomMaxHeap<Pair> pq; // Custom heap without STL\n    dist[src] = 0;\n    pq.push({src, 0});\n    // Greedy shortest-path tree relaxation\n    return dist;\n}",
    },
    shortCaption: "FastGo: Dijkstra routing, a max-heap and a hash table written without the STL, with a Crow API and a React dashboard.",
  },

  "assembly-snake": {
    file: {
      name: "snake.asm",
      lang: "asm",
      code: "section .text\n    global _start\n_start:\n    mov ah, 0x00      ; Set video mode\n    mov al, 0x13      ; 320x200 256 colors\n    int 0x10\ngame_loop:\n    call update_snake\n    call check_collision\n    call draw_frame\n    jmp game_loop",
    },
    artifact: "snake",
    shortCaption: "Computer organization and assembly: CPUs and registers, and a Snake game written in assembly.",
  },

  "security-firewall": {
    file: {
      name: "firewall.py",
      lang: "py",
      code: "import time\n\nRATE_LIMIT = 50 # req/sec\nTRAFFIC_WINDOW = {}\n\ndef inspect_packet(src_ip: str) -> bool:\n    now = time.time()\n    timestamps = [t for t in TRAFFIC_WINDOW.get(src_ip, []) if now - t < 1.0]\n    if len(timestamps) >= RATE_LIMIT:\n        quarantine_ip(src_ip)\n        return False # DROP\n    timestamps.append(now)\n    TRAFFIC_WINDOW[src_ip] = timestamps\n    return True  # ALLOW",
    },
    shortCaption: "Information security: cryptography and attack prevention, a Python DoS and DDoS firewall, and a hardened PERN app tested with attacks from Linux.",
  },

  "ai-puzzle-solver": {
    file: {
      name: "a_star_solver.py",
      lang: "py",
      code: "def a_star_search(start_state, goal_state, h_fn):\n    open_set = PriorityQueue()\n    open_set.put((0 + h_fn(start_state), 0, start_state, []))\n    visited = set()\n    while not open_set.empty():\n        f, g, current, path = open_set.get()\n        if current == goal_state: return path\n        visited.add(tuple(current))\n        # Expand adjacent board moves",
    },
    artifact: "puzzle",
    shortCaption: "Artificial intelligence: supervised learning and search, applied in a puzzle solver that tries different AI algorithms.",
  },

  "ai-parking-system": {
    file: {
      name: "parking_api.py",
      lang: "py",
      code: "from fastapi import FastAPI\nimport psycopg2\n\napp = FastAPI()\n\n@app.get('/api/v1/lots/{lot_id}/occupancy')\ndef get_occupancy(lot_id: str):\n    # Query bay statuses from PostgreSQL\n    query = 'SELECT bay_id, is_occupied FROM bays WHERE lot_id = %s'\n    return fetch_lot_metrics(lot_id, query)",
    },
    shortCaption: "An AI-powered parking system built with Next.js, Python and PostgreSQL.",
  },

  "messpro-production": {
    file: {
      name: "nginx.conf",
      lang: "nginx",
      code: "upstream messpro_backend {\n    least_conn;\n    server 127.0.0.1:5001 max_fails=3 fail_timeout=10s;\n    server 127.0.0.1:5002 max_fails=3 fail_timeout=10s;\n}\n\nserver {\n    listen 80;\n    server_name messpro.duckdns.org;\n    location /api/ {\n        proxy_pass http://messpro_backend;\n        proxy_set_header X-Real-IP $remote_addr;\n    }\n}",
    },
    shortCaption: "MessPro: I led the team and the system architecture. MERN on AWS EC2 with Nginx load balancing, 600+ users in 2 hostels, tested to a capacity of 2000+ users.",
  },

  "freelance-autosms": {
    file: {
      name: "sms_dispatch.dart",
      lang: "dart",
      code: "class SmsDispatchService {\n  Future<void> sendBatchedSms({\n    required List<String> recipients,\n    required String template,\n  }) async {\n    for (final phone in recipients) {\n      final payload = formatMessage(template, phone);\n      await TelephonyClient.dispatch(payload);\n    }\n  }\n}",
    },
    shortCaption: "AutoSMS, a part-time freelance Flutter app that automates SMS across different numbers for a client's agency.",
  },

  now: {
    file: {
      name: "AttendanceController.cs",
      lang: "cs",
      code: "[ApiController]\n[Route(\"api/v1/[controller]\")]\npublic class AttendanceController : ControllerBase {\n    [HttpPost(\"scan\")]\n    public async Task<IActionResult> RecordSessionAttendance([FromBody] QRScanRequest req) {\n        var session = await _scheduleService.GetActiveSessionAsync(req.SessionId);\n        var valid = await _attendanceService.VerifyStudentQRAsync(session, req.StudentId);\n        return Ok(new { recorded = valid, timestamp = DateTime.UtcNow });\n    }\n}",
    },
    shortCaption: "Now: the University of Engineering and Technology's attendance and weekly schedule system, a Flutter app on a .NET C# backend, while learning operating systems and machine learning.",
  },
};
