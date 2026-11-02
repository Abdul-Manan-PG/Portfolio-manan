import type { CityNode, GraphEdge } from "./types";

export const CITIES: CityNode[] = [
  { id: "peshawar", name: "Peshawar", x: 0.14, y: 0.18 },
  { id: "islamabad", name: "Islamabad", x: 0.36, y: 0.15 },
  { id: "rawalpindi", name: "Rawalpindi", x: 0.32, y: 0.30 },
  { id: "sialkot", name: "Sialkot", x: 0.82, y: 0.22 },
  { id: "gujranwala", name: "Gujranwala", x: 0.60, y: 0.32 },
  { id: "lahore", name: "Lahore", x: 0.74, y: 0.48 },
  { id: "faisalabad", name: "Faisalabad", x: 0.44, y: 0.48 },
  { id: "quetta", name: "Quetta", x: 0.15, y: 0.62 },
  { id: "multan", name: "Multan", x: 0.40, y: 0.68 },
  { id: "karachi", name: "Karachi", x: 0.42, y: 0.88 },
];

export const EDGES: GraphEdge[] = [
  { u: "peshawar", v: "islamabad", weight: 5 },
  { u: "islamabad", v: "rawalpindi", weight: 2 },
  { u: "rawalpindi", v: "gujranwala", weight: 6 },
  { u: "rawalpindi", v: "faisalabad", weight: 7 },
  { u: "gujranwala", v: "sialkot", weight: 3 },
  { u: "gujranwala", v: "lahore", weight: 3 },
  { u: "sialkot", v: "lahore", weight: 4 },
  { u: "lahore", v: "faisalabad", weight: 4 },
  { u: "lahore", v: "multan", weight: 8 },
  { u: "faisalabad", v: "multan", weight: 6 },
  { u: "peshawar", v: "quetta", weight: 12 },
  { u: "faisalabad", v: "quetta", weight: 11 },
  { u: "multan", v: "quetta", weight: 9 },
  { u: "multan", v: "karachi", weight: 10 },
  { u: "quetta", v: "karachi", weight: 8 },
];

export function getCanonicalEdgeKey(u: string, v: string): string {
  return u < v ? `${u}--${v}` : `${v}--${u}`;
}

export function parseEdgeKey(key: string): [string, string] {
  const parts = key.split("--");
  return [parts[0], parts[1]];
}

