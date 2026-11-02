import { MaxHeap } from "../lib/fastgo/maxheap";
import { HashTable } from "../lib/fastgo/hashtable";
import { dijkstra, bellmanFord } from "../lib/fastgo/dijkstra";
import { FastGoSimulation, mulberry32 } from "../lib/fastgo/sim";
import { getCanonicalEdgeKey } from "../lib/fastgo/graph";

interface TestResult {
  name: string;
  passed: boolean;
  details: string;
}

const results: TestResult[] = [];

// ============================================================================
// ASSERTION 1: Dijkstra matches Bellman-Ford on 200 random graphs
// ============================================================================
console.log("Running Assertion 1: Dijkstra vs Bellman-Ford on 200 random graphs...");
let a1Passed = true;
let a1Count = 0;
const rng1 = mulberry32(42);

for (let g = 0; g < 200; g++) {
  const nodeCount = 5 + Math.floor(rng1() * 12); // 5 to 16 nodes
  const nodes = Array.from({ length: nodeCount }, (_, i) => `n${i}`);
  const edgeCount = Math.floor(rng1() * (nodeCount * 3)) + 3;
  const edges: { u: string; v: string; weight: number }[] = [];

  for (let e = 0; e < edgeCount; e++) {
    const u = nodes[Math.floor(rng1() * nodeCount)];
    const v = nodes[Math.floor(rng1() * nodeCount)];
    if (u === v) continue;
    const weight = 1 + Math.floor(rng1() * 50);
    edges.push({ u, v, weight });
  }

  // Random closed edges
  const closed = new Set<string>();
  for (const edge of edges) {
    if (rng1() < 0.2) {
      closed.add(getCanonicalEdgeKey(edge.u, edge.v));
    }
  }

  const start = nodes[Math.floor(rng1() * nodeCount)];
  const target = nodes[Math.floor(rng1() * nodeCount)];

  const dij = dijkstra(nodes, edges, start, target, closed);
  const bf = bellmanFord(nodes, edges, start, target, closed);

  if (dij === null && bf === null) {
    a1Count++;
    continue;
  }

  if ((dij === null && bf !== null) || (dij !== null && bf === null)) {
    console.error(`Mismatch at graph ${g}: dij=${dij ? dij.distance : "null"}, bf=${bf ? bf.distance : "null"}`);
    a1Passed = false;
    break;
  }

  if (dij !== null && bf !== null) {
    if (dij.distance !== bf.distance) {
      console.error(`Distance mismatch at graph ${g}: dij=${dij.distance}, bf=${bf.distance}`);
      a1Passed = false;
      break;
    }
    a1Count++;
  }
}

results.push({
  name: "1. Dijkstra vs Bellman-Ford",
  passed: a1Passed,
  details: `Verified on ${a1Count}/200 random graphs with closed edges & disconnects`,
});

// ============================================================================
// ASSERTION 2: Max-Heap pops strictly in priority order for 10,000 random inserts
// ============================================================================
console.log("Running Assertion 2: Max-heap priority order on 10,000 inserts...");
let a2Passed = true;
const rng2 = mulberry32(101);
const heap = new MaxHeap<number>((a, b) => a - b);
const insertCount = 10000;

for (let i = 0; i < insertCount; i++) {
  heap.push(Math.floor(rng2() * 1000000));
}

let prev = Infinity;
let poppedCount = 0;
while (!heap.isEmpty) {
  const val = heap.pop()!;
  poppedCount++;
  if (val > prev) {
    console.error(`Heap order violated: popped ${val} after ${prev}`);
    a2Passed = false;
    break;
  }
  prev = val;
}

if (poppedCount !== insertCount) {
  a2Passed = false;
}

results.push({
  name: "2. Max-Heap Priority Order",
  passed: a2Passed,
  details: `Popped ${poppedCount.toLocaleString()} items strictly non-increasing`,
});

// ============================================================================
// ASSERTION 3: Hash table returns correct values after 5,000 inserts & deletes
// with forced collisions, and probe sequences never loop
// ============================================================================
console.log("Running Assertion 3: Hash table triangular probing with 5,000 inserts/deletes...");
let a3Passed = true;
const ht = new HashTable<number>(16);
const refMap = new Map<string, number>();
const rng3 = mulberry32(555);

// To force collisions, generate keys with common prefixes and short alphabets
const chars = "abcde";
function makeColKey(): string {
  let s = "key_";
  for (let j = 0; j < 4; j++) {
    s += chars[Math.floor(rng3() * chars.length)];
  }
  return s;
}

for (let i = 0; i < 5000; i++) {
  const op = rng3();
  const k = makeColKey();
  const v = Math.floor(rng3() * 100000);

  if (op < 0.6) {
    // Insert / update
    ht.set(k, v);
    refMap.set(k, v);
  } else if (op < 0.85) {
    // Lookup check
    const expected = refMap.get(k);
    const actual = ht.get(k);
    if (expected !== actual) {
      console.error(`Hash table lookup mismatch for key '${k}': expected ${expected}, got ${actual}`);
      a3Passed = false;
      break;
    }
  } else {
    // Delete
    const deleted = ht.delete(k);
    const hadKey = refMap.has(k);
    refMap.delete(k);
    if (deleted !== hadKey) {
      console.error(`Hash table delete mismatch for key '${k}': expected ${hadKey}, got ${deleted}`);
      a3Passed = false;
      break;
    }
  }
}

// Final verification of all remaining entries
if (a3Passed) {
  for (const [k, expected] of refMap.entries()) {
    const actual = ht.get(k);
    if (actual !== expected) {
      console.error(`Final check mismatch for key '${k}': expected ${expected}, got ${actual}`);
      a3Passed = false;
      break;
    }
  }
  if (ht.size !== refMap.size) {
    console.error(`Size mismatch: ht.size=${ht.size}, refMap.size=${refMap.size}`);
    a3Passed = false;
  }
}

results.push({
  name: "3. Hash Table Quadratic Probing",
  passed: a3Passed,
  details: `5,000 ops verified against reference map; avg probes: ${ht.averageProbes}`,
});

// ============================================================================
// ASSERTION 4: 500-tick seeded simulation delivers parcels and never leaves courier on closed edge
// ============================================================================
console.log("Running Assertion 4: 500-tick seeded FastGo simulation...");
let a4Passed = true;
const sim = new FastGoSimulation(999);
const rng4 = mulberry32(777);

for (let t = 1; t <= 500; t++) {
  // Periodically toggle roads (including closures)
  if (t === 50 || t === 120 || t === 220 || t === 350) {
    sim.toggleEdgeClosed("lahore", "faisalabad");
  }
  if (t === 80 || t === 180 || t === 300) {
    sim.toggleEdgeClosed("islamabad", "rawalpindi");
  }

  sim.tick();

  // INVARIANT CHECK: No active courier should EVER be travelling along a closed edge
  for (const courier of sim.couriers) {
    if (courier.nextCity) {
      const edgeKey = getCanonicalEdgeKey(courier.currentCity, courier.nextCity);
      if (sim.closedEdges.has(edgeKey)) {
        console.error(`Invariant violated at tick ${t}: Courier ${courier.id} is on closed edge ${edgeKey}!`);
        a4Passed = false;
        break;
      }
    }
  }

  if (!a4Passed) break;
}

const stats = sim.getStats();
if (stats.deliveredCount === 0) {
  console.error("Simulation failed to deliver any parcels in 500 ticks!");
  a4Passed = false;
}

results.push({
  name: "4. 500-Tick Simulation Invariants",
  passed: a4Passed,
  details: `Delivered ${stats.deliveredCount} parcels; 0 couriers on closed edges; avg transit: ${stats.averageTicksPerDelivery} ticks`,
});

// ============================================================================
// SUMMARY TABLE
// ============================================================================
console.log("\n--------------------------------------------------------------------------------------------------");
console.log(`| ${"Test".padEnd(35)} | ${"Status".padEnd(8)} | ${"Details".padEnd(46)} |`);
console.log("--------------------------------------------------------------------------------------------------");

let allPassed = true;
for (const r of results) {
  if (!r.passed) allPassed = false;
  const statusStr = r.passed ? "PASS" : "FAIL";
  console.log(`| ${r.name.padEnd(35)} | ${statusStr.padEnd(8)} | ${r.details.padEnd(46)} |`);
}
console.log("--------------------------------------------------------------------------------------------------");

if (!allPassed) {
  console.error("\n❌ check:fastgo FAILED! Exiting with code 1.");
  process.exit(1);
} else {
  console.log("\n✅ All 4 FastGo engine tests PASSED!");
  process.exit(0);
}

