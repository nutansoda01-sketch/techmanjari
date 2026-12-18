export type Kind = "pothole" | "speed breaker";
export interface Point {
  lat: number;
  lng: number;
  segment: string;
  route: string;
  direction: string;
}
export interface Vehicle extends Point {
  id: string;
  bearing: number;
  speed: number;
  distance: number | null;
  eta: number | null;
  warning: boolean;
}
export interface Hazard extends Point {
  id: string;
  type: Kind;
  time: string;
  confidence: number | null;
  source: string;
  status: string;
  confirmations: number;
  snapshot: string | null;
}
export interface Entry {
  id: number;
  time: string;
  kind: string;
  message: string;
  vehicle: string | null;
  hazard_id: string | null;
}
export interface Model {
  ready: boolean;
  name: string;
  device: string;
  classes: Record<string, string>;
  error: string | null;
}
export interface Settings {
  rate: number;
  warning_distance: number;
  warning_seconds: number;
  confirmations: number;
  absence: number;
  cooldown: number;
}
export interface State {
  vehicles: Vehicle[];
  hazards: Hazard[];
  events: Entry[];
  model: Model;
  settings: Settings;
  running: boolean;
  clock: number;
  database: string;
}
export interface Box {
  type: Kind;
  confidence: number;
  xyxy: number[];
}
export interface Prediction {
  width: number;
  height: number;
  boxes: Box[];
  latency_ms: number;
  confirmed: string[];
}
export interface Routes {
  type: "FeatureCollection";
  features: {
    type: "Feature";
    properties: { id: string; name: string };
    geometry: { type: "LineString"; coordinates: [number, number][] };
  }[];
}
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init);
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw Error(
      typeof error.detail === "string" ? error.detail : response.statusText,
    );
  }
  return response.json();
}
