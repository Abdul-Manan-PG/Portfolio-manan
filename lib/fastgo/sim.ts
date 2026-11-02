import { CITIES, EDGES, getCanonicalEdgeKey } from "./graph";
import type { CityNode, Courier, FastGoStats, Parcel } from "./types";
import { MaxHeap } from "./maxheap";
import { HashTable } from "./hashtable";
import { dijkstra } from "./dijkstra";

export function mulberry32(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class FastGoSimulation {
  public tickCount = 0;
  public couriers: Courier[] = [];
  public parcelHeap: MaxHeap<Parcel>;
  public cityTable: HashTable<CityNode>;
  public closedEdges: Set<string> = new Set();
  public deliveredParcels: Parcel[] = [];
  public totalDeliveryTicks = 0;
  public statusMessage = "Simulation ready. 2 couriers on standby.";
  public statusTick = 0;

  private rng: () => number;
  private nextParcelNum = 1;
  private seed: number;

  constructor(seed = 1337) {
    this.seed = seed;
    this.rng = mulberry32(seed);

    // Max-heap prioritizes urgency DESC, ties broken by createdAtTick ASC (older first)
    this.parcelHeap = new MaxHeap<Parcel>((a, b) => {
      if (a.urgency !== b.urgency) {
        return a.urgency - b.urgency;
      }
      return b.createdAtTick - a.createdAtTick;
    });

    this.cityTable = new HashTable<CityNode>(16);
    this.initCityTable();
    this.initCouriers();
  }

  private initCityTable(): void {
    this.cityTable.clear();
    for (const city of CITIES) {
      this.cityTable.set(city.id, city);
      this.cityTable.set(city.name.toLowerCase(), city);
    }
  }

  private initCouriers(): void {
    this.couriers = [
      {
        id: "C-1",
        currentCity: "lahore",
        nextCity: null,
        targetCity: null,
        edgeProgress: 0,
        parcel: null,
        path: [],
        isIdle: true,
      },
      {
        id: "C-2",
        currentCity: "islamabad",
        nextCity: null,
        targetCity: null,
        edgeProgress: 0,
        parcel: null,
        path: [],
        isIdle: true,
      },
    ];
  }

  reset(seed?: number): void {
    if (seed !== undefined) {
      this.seed = seed;
    }
    this.rng = mulberry32(this.seed);
    this.tickCount = 0;
    this.totalDeliveryTicks = 0;
    this.deliveredParcels = [];
    this.closedEdges.clear();
    this.parcelHeap.clear();
    this.nextParcelNum = 1;
    this.statusMessage = "Simulation reset to initial state.";
    this.statusTick = 0;
    this.initCityTable();
    this.initCouriers();
  }

  findCity(idOrName: string): CityNode | undefined {
    return this.cityTable.get(idOrName.toLowerCase());
  }

  spawnParcel(destId?: string, forcedUrgency?: number): Parcel | null {
    const cityIds = CITIES.map((c) => c.id);
    let target = destId;
    if (!target || !this.findCity(target)) {
      target = cityIds[Math.floor(this.rng() * cityIds.length)];
    }

    // Pick origin different from target
    const remaining = cityIds.filter((id) => id !== target);
    const origin = remaining[Math.floor(this.rng() * remaining.length)];

    const urgency =
      forcedUrgency !== undefined
        ? Math.min(5, Math.max(1, forcedUrgency))
        : 1 + Math.floor(this.rng() * 5);

    const parcel: Parcel = {
      id: `P-${this.nextParcelNum++}`,
      origin,
      destination: target,
      urgency,
      createdAtTick: this.tickCount,
    };

    this.parcelHeap.push(parcel);
    const destCity = this.findCity(target)?.name ?? target;
    this.statusMessage = `Spawned ${parcel.id} for ${destCity} (Urgency ${urgency}).`;
    this.statusTick = this.tickCount;
    return parcel;
  }

  toggleEdgeClosed(u: string, v: string): boolean {
    const key = getCanonicalEdgeKey(u, v);
    let isNowClosed = false;

    if (this.closedEdges.has(key)) {
      this.closedEdges.delete(key);
      isNowClosed = false;
      this.statusMessage = `Road re-opened: ${u} ↔ ${v}.`;
    } else {
      this.closedEdges.add(key);
      isNowClosed = true;
      this.statusMessage = `Road CLOSED: ${u} ↔ ${v}. Checking routes…`;
    }

    this.statusTick = this.tickCount;
    this.handleRoadStatusChange(key, isNowClosed);
    return isNowClosed;
  }

  private handleRoadStatusChange(edgeKey: string, isClosed: boolean): void {
    if (!isClosed) return;

    // Check all couriers currently traveling or scheduled on this edge
    const nodes = CITIES.map((c) => c.id);

    for (const courier of this.couriers) {
      if (courier.isIdle || !courier.parcel || !courier.targetCity) continue;

      // Check if courier's remaining route includes the closed edge
      const route = [courier.currentCity, ...(courier.nextCity ? [courier.nextCity] : []), ...courier.path];
      let crosses = false;
      for (let i = 0; i < route.length - 1; i++) {
        if (getCanonicalEdgeKey(route[i], route[i + 1]) === edgeKey) {
          crosses = true;
          break;
        }
      }

      if (!crosses) continue;

      // Courier must reroute from current node (or from nextCity if already en-route)
      const rerouteStart = courier.nextCity ?? courier.currentCity;
      const res = dijkstra(nodes, EDGES, rerouteStart, courier.targetCity, this.closedEdges);

      if (res && res.path.length > 0) {
        courier.path = res.path.slice(1);
        this.statusMessage = `Courier ${courier.id} dynamically re-routed around road closure.`;
      } else {
        // Destination unreachable: return parcel to heap with urgency bump!
        const bumpedUrgency = Math.min(5, courier.parcel.urgency + 1);
        courier.parcel.urgency = bumpedUrgency;
        this.parcelHeap.push(courier.parcel);

        this.statusMessage = `Destination unreachable. Parcel ${courier.parcel.id} returned to heap (urgency ${bumpedUrgency}).`;
        courier.parcel = null;
        courier.targetCity = null;
        courier.path = [];
        courier.nextCity = null;
        courier.edgeProgress = 0;
        courier.isIdle = true;
      }
    }
  }

  tick(): void {
    this.tickCount++;

    // 1. Auto-spawn parcel every 6 ticks (or if heap is empty and both idle)
    if (this.tickCount % 6 === 0 || (this.parcelHeap.isEmpty && this.couriers.every((c) => c.isIdle))) {
      this.spawnParcel();
    }

    const nodes = CITIES.map((c) => c.id);

    // 2. Dispatch pending parcels from max-heap to idle couriers
    for (const courier of this.couriers) {
      if (!courier.isIdle || this.parcelHeap.isEmpty) continue;

      const parcel = this.parcelHeap.pop();
      if (!parcel) continue;

      // Find route from courier's current position to parcel destination
      // Using quadratic-probing table lookup
      const destCityNode = this.cityTable.get(parcel.destination);
      if (!destCityNode) continue;

      const routeRes = dijkstra(nodes, EDGES, courier.currentCity, destCityNode.id, this.closedEdges);

      if (routeRes && routeRes.path.length > 1) {
        courier.parcel = parcel;
        courier.targetCity = parcel.destination;
        courier.path = routeRes.path.slice(1);
        courier.nextCity = courier.path.shift() ?? null;
        courier.edgeProgress = 0;
        courier.isIdle = false;
        this.statusMessage = `Courier ${courier.id} dispatched with ${parcel.id} (urgency ${parcel.urgency}).`;
        this.statusTick = this.tickCount;
      } else if (routeRes && routeRes.path.length === 1 && routeRes.path[0] === courier.currentCity) {
        // Already at destination!
        parcel.deliveredAtTick = this.tickCount;
        this.deliveredParcels.push(parcel);
        this.totalDeliveryTicks += this.tickCount - parcel.createdAtTick;
        this.statusMessage = `Parcel ${parcel.id} instantly delivered at ${courier.currentCity}!`;
        this.statusTick = this.tickCount;
      } else {
        // Unreachable: return to heap with slight urgency boost
        parcel.urgency = Math.min(5, parcel.urgency + 1);
        this.parcelHeap.push(parcel);
      }
    }

    // 3. Move couriers along route
    for (const courier of this.couriers) {
      if (courier.isIdle || !courier.nextCity) continue;

      // Verify the edge is not closed
      const currentEdgeKey = getCanonicalEdgeKey(courier.currentCity, courier.nextCity);
      if (this.closedEdges.has(currentEdgeKey)) {
        // Road was closed: re-evaluate immediately
        const res = dijkstra(nodes, EDGES, courier.currentCity, courier.targetCity!, this.closedEdges);
        if (res && res.path.length > 1) {
          courier.path = res.path.slice(1);
          courier.nextCity = courier.path.shift() ?? null;
          courier.edgeProgress = 0;
        } else {
          if (courier.parcel) {
            courier.parcel.urgency = Math.min(5, courier.parcel.urgency + 1);
            this.parcelHeap.push(courier.parcel);
          }
          courier.parcel = null;
          courier.targetCity = null;
          courier.path = [];
          courier.nextCity = null;
          courier.edgeProgress = 0;
          courier.isIdle = true;
          continue;
        }
      }

      // Arrive at next city
      if (!courier.nextCity) continue;
      courier.currentCity = courier.nextCity;
      courier.edgeProgress = 0;

      // Check if destination reached
      if (courier.currentCity === courier.targetCity && courier.parcel) {
        courier.parcel.deliveredAtTick = this.tickCount;
        const transitTime = this.tickCount - courier.parcel.createdAtTick;
        this.deliveredParcels.push(courier.parcel);
        this.totalDeliveryTicks += transitTime;

        const destName = this.cityTable.get(courier.currentCity)?.name ?? courier.currentCity;
        this.statusMessage = `Delivered ${courier.parcel.id} to ${destName} in ${transitTime} ticks!`;
        this.statusTick = this.tickCount;

        courier.parcel = null;
        courier.targetCity = null;
        courier.nextCity = null;
        courier.path = [];
        courier.isIdle = true;
      } else if (courier.path.length > 0) {
        // Advance to next leg
        courier.nextCity = courier.path.shift() ?? null;
      } else {
        // No remaining path
        courier.nextCity = null;
        courier.isIdle = true;
      }
    }
  }

  getStats(): FastGoStats {
    const deliveredCount = this.deliveredParcels.length;
    const avgTicks =
      deliveredCount > 0
        ? Number((this.totalDeliveryTicks / deliveredCount).toFixed(1))
        : 0;

    return {
      tick: this.tickCount,
      deliveredCount,
      totalDeliveryTicks: this.totalDeliveryTicks,
      averageTicksPerDelivery: avgTicks,
      hashLookups: this.cityTable.totalLookups,
      totalProbes: this.cityTable.totalProbes,
      averageProbes: this.cityTable.averageProbes,
    };
  }

  getPendingParcels(): Parcel[] {
    return this.parcelHeap.toSortedArray();
  }
}
