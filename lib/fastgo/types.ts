export interface CityNode {
  id: string;
  name: string;
  x: number; // 0..1 normalized
  y: number; // 0..1 normalized
}

export interface GraphEdge {
  u: string;
  v: string;
  weight: number;
}

export interface Parcel {
  id: string;
  origin: string;
  destination: string;
  urgency: number; // 1 (lowest) to 5 (highest)
  createdAtTick: number;
  deliveredAtTick?: number;
}

export interface Courier {
  id: string;
  currentCity: string;
  nextCity: string | null;
  targetCity: string | null;
  edgeProgress: number; // 0..1
  parcel: Parcel | null;
  path: string[]; // sequence of city ids to traverse
  isIdle: boolean;
}

export interface FastGoStats {
  tick: number;
  deliveredCount: number;
  totalDeliveryTicks: number;
  averageTicksPerDelivery: number;
  hashLookups: number;
  totalProbes: number;
  averageProbes: number;
}

