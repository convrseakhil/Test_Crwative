// ─────────────────────────────────────────────────────────
// PODIUM WALK — Shared Data Models
// ─────────────────────────────────────────────────────────

export type ConnectionStatus = 'connected' | 'disconnected' | 'reconnecting';
export type PaceLevel = 'idle' | 'slow' | 'walk' | 'fast';
export type TeleportStatus = 'idle' | 'pending' | 'fading' | 'complete' | 'error';

// ── Session ───────────────────────────────────────────────

export interface Session {
  id: string;
  deviceId: string;
  startedAt: number;
  lastSeen: number;
  appVersion: string;
}

// ── Visitor Position ──────────────────────────────────────

export interface WorldPosition {
  x: number;
  y: number;
  z: number;
}

export interface CameraRotation {
  yaw: number;
  pitch: number;
}

// ── Hotspot (Teleport Destination) ────────────────────────

export interface Hotspot {
  id: string;
  name: string;
  description: string;
  thumbnailUrl: string;
  category: HotspotCategory;
  position: WorldPosition;
  previewVideoUrl?: string;
}

export type HotspotCategory =
  | 'plaza'
  | 'retail'
  | 'garden'
  | 'entrance'
  | 'amenity'
  | 'residential'
  | 'rooftop';

// ── Route / Junction ──────────────────────────────────────

export interface Route {
  id: string;
  name: string;
  description: string;
  nodes: RouteNode[];
  totalDistanceM: number;
  estimatedDurationMin: number;
  category: RouteCategory;
  previewImageUrl?: string;
}

export type RouteCategory = 'main' | 'scenic' | 'shortcut' | 'amenity';

export interface RouteNode {
  nodeId: string;
  position: WorldPosition;
  type: 'waypoint' | 'junction' | 'destination' | 'hotspot';
  hotspotId?: string;
  junctionId?: string;
}

export interface Junction {
  id: string;
  position: WorldPosition;
  options: JunctionOption[];
}

export interface JunctionOption {
  routeId: string;
  label: string;
  description: string;
  previewImageUrl?: string;
  estimatedDistanceM: number;
  direction: 'left' | 'right' | 'straight';
}

// ── Minimap ───────────────────────────────────────────────

export interface MinimapConfig {
  worldBoundsM: { width: number; height: number };
  originOffset: { x: number; y: number };
  scale: number;
}

export interface MinimapHotspot {
  hotspotId: string;
  mapX: number;
  mapY: number;
  label: string;
  icon: string;
}

// ── Treadmill ─────────────────────────────────────────────

export interface TreadmillState {
  connected: boolean;
  speedMs: number;
  speedKmh: number;
  totalDistanceM: number;
  pace: PaceLevel;
}

// ── Server Diagnostics ────────────────────────────────────

export interface ServerDiagnostics {
  serverVersion: string;
  uptime: number;
  connectedClients: number;
  unrealConnected: boolean;
  treadmillConnected: boolean;
  latencyMs: number;
  environment: 'development' | 'staging' | 'production';
}
