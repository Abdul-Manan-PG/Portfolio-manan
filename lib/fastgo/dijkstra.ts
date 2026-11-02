import { getCanonicalEdgeKey } from "./graph";

export interface PathResult {
  distance: number;
  path: string[];
}

interface HeapNode {
  id: string;
  dist: number;
}

class MinHeap {
  private data: HeapNode[] = [];

  get size(): number {
    return this.data.length;
  }

  get isEmpty(): boolean {
    return this.data.length === 0;
  }

  push(item: HeapNode): void {
    this.data.push(item);
    this.up(this.data.length - 1);
  }

  pop(): HeapNode | undefined {
    if (this.data.length === 0) return undefined;
    const top = this.data[0];
    const last = this.data.pop();
    if (this.data.length > 0 && last !== undefined) {
      this.data[0] = last;
      this.down(0);
    }
    return top;
  }

  private up(i: number): void {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.data[i].dist < this.data[p].dist) {
        const tmp = this.data[i];
        this.data[i] = this.data[p];
        this.data[p] = tmp;
        i = p;
      } else {
        break;
      }
    }
  }

  private down(i: number): void {
    const len = this.data.length;
    while (true) {
      let smallest = i;
      const l = (i << 1) + 1;
      const r = l + 1;
      if (l < len && this.data[l].dist < this.data[smallest].dist) smallest = l;
      if (r < len && this.data[r].dist < this.data[smallest].dist) smallest = r;
      if (smallest !== i) {
        const tmp = this.data[i];
        this.data[i] = this.data[smallest];
        this.data[smallest] = tmp;
        i = smallest;
      } else {
        break;
      }
    }
  }
}

/**
 * Dijkstra shortest path routing with closed edge rejection and binary min-heap.
 * Returns { distance, path } or null if unreachable.
 */
export function dijkstra(
  nodes: string[],
  edges: { u: string; v: string; weight: number }[],
  start: string,
  target: string,
  closedEdges?: Set<string>,
  isDirected = false
): PathResult | null {
  if (start === target) {
    return { distance: 0, path: [start] };
  }

  // Build adjacency list
  const adj = new Map<string, { to: string; weight: number; edgeKey: string }[]>();
  for (const n of nodes) {
    adj.set(n, []);
  }

  for (const e of edges) {
    const key = isDirected ? `${e.u}->${e.v}` : getCanonicalEdgeKey(e.u, e.v);
    if (closedEdges && closedEdges.has(key)) {
      continue;
    }
    adj.get(e.u)?.push({ to: e.v, weight: e.weight, edgeKey: key });
    if (!isDirected) {
      adj.get(e.v)?.push({ to: e.u, weight: e.weight, edgeKey: key });
    }
  }

  const dist = new Map<string, number>();
  const prev = new Map<string, string | null>();

  for (const n of nodes) {
    dist.set(n, Infinity);
    prev.set(n, null);
  }

  dist.set(start, 0);

  const pq = new MinHeap();
  pq.push({ id: start, dist: 0 });

  while (!pq.isEmpty) {
    const cur = pq.pop();
    if (!cur) break;
    const { id: u, dist: d } = cur;

    if (d > (dist.get(u) ?? Infinity)) continue;
    if (u === target) break;

    const neighbors = adj.get(u);
    if (!neighbors) continue;

    for (const { to: v, weight: w } of neighbors) {
      const nextDist = d + w;
      if (nextDist < (dist.get(v) ?? Infinity)) {
        dist.set(v, nextDist);
        prev.set(v, u);
        pq.push({ id: v, dist: nextDist });
      }
    }
  }

  const targetDist = dist.get(target);
  if (targetDist === undefined || targetDist === Infinity) {
    return null;
  }

  // Reconstruct path
  const path: string[] = [];
  let curr: string | null = target;
  while (curr !== null) {
    path.unshift(curr);
    curr = prev.get(curr) ?? null;
  }

  if (path.length === 0 || path[0] !== start) {
    return null;
  }

  return { distance: targetDist, path };
}

/**
 * Reference Bellman-Ford implementation for testing correctness against Dijkstra.
 */
export function bellmanFord(
  nodes: string[],
  edges: { u: string; v: string; weight: number }[],
  start: string,
  target: string,
  closedEdges?: Set<string>,
  isDirected = false
): PathResult | null {
  if (start === target) return { distance: 0, path: [start] };

  // Collect valid edges
  const activeEdges: { u: string; v: string; weight: number }[] = [];
  for (const e of edges) {
    const key = isDirected ? `${e.u}->${e.v}` : getCanonicalEdgeKey(e.u, e.v);
    if (closedEdges && closedEdges.has(key)) continue;
    activeEdges.push({ u: e.u, v: e.v, weight: e.weight });
    if (!isDirected) {
      activeEdges.push({ u: e.v, v: e.u, weight: e.weight });
    }
  }

  const dist = new Map<string, number>();
  const prev = new Map<string, string | null>();

  for (const n of nodes) {
    dist.set(n, Infinity);
    prev.set(n, null);
  }
  dist.set(start, 0);

  const V = nodes.length;
  for (let i = 1; i <= V - 1; i++) {
    let changed = false;
    for (const { u, v, weight } of activeEdges) {
      const du = dist.get(u)!;
      if (du !== Infinity && du + weight < dist.get(v)!) {
        dist.set(v, du + weight);
        prev.set(v, u);
        changed = true;
      }
    }
    if (!changed) break;
  }

  const targetDist = dist.get(target)!;
  if (targetDist === Infinity) return null;

  const path: string[] = [];
  let curr: string | null = target;
  while (curr !== null) {
    path.unshift(curr);
    curr = prev.get(curr) ?? null;
  }

  if (path.length === 0 || path[0] !== start) return null;
  return { distance: targetDist, path };
}

