// ─────────────────────────────────────────────────────────
// PODIUM WALK — Shared Socket Event Contracts
// ─────────────────────────────────────────────────────────

// ── Client → Server Events ────────────────────────────────

export interface LookAroundPayload {
  yaw: number;   // degrees, -180 to 180
  pitch: number; // degrees, -90 to 90
  timestamp: number;
  sessionId: string;
}

export interface TeleportPayload {
  hotspotId: string;
  sessionId: string;
  timestamp: number;
}

export interface RouteSelectedPayload {
  routeId: string;
  junctionId: string;
  sessionId: string;
  timestamp: number;
}

export interface HeartbeatPayload {
  sessionId: string;
  timestamp: number;
  clientTime: number;
}

export interface SessionStartPayload {
  sessionId: string;
  deviceId: string;
  tabletModel?: string;
  appVersion: string;
}

export interface SessionEndPayload {
  sessionId: string;
  reason: 'user' | 'timeout' | 'error';
}

// ── Server → Client Events ────────────────────────────────

export interface PositionUpdatePayload {
  x: number;
  y: number;
  z: number;
  rotation: number; // yaw degrees
  timestamp: number;
}

export interface SpeedUpdatePayload {
  speedMs: number;       // metres per second
  speedKmh: number;      // km/h display
  distanceM: number;     // total metres walked
  pace: 'idle' | 'slow' | 'walk' | 'fast';
  timestamp: number;
}

export interface JunctionDetectedPayload {
  junctionId: string;
  routes: RouteOption[];
  position: { x: number; y: number; z: number };
  timeoutSeconds: number;
  timestamp: number;
}

export interface RouteOption {
  routeId: string;
  label: string;
  description: string;
  previewImageUrl?: string;
  estimatedDistanceM: number;
  estimatedDurationSec: number;
  direction: 'left' | 'right' | 'straight';
}

export interface TeleportCompletePayload {
  hotspotId: string;
  position: { x: number; y: number; z: number };
  success: boolean;
  errorMessage?: string;
  timestamp: number;
}

export interface RouteConfirmedPayload {
  routeId: string;
  junctionId: string;
  success: boolean;
  errorMessage?: string;
  timestamp: number;
}

export interface ConnectionStatePayload {
  status: 'connected' | 'disconnected' | 'reconnecting';
  unrealConnected: boolean;
  treadmillConnected: boolean;
  sessionId?: string;
  timestamp: number;
}

export interface HeartbeatAckPayload {
  serverTime: number;
  latencyMs: number;
  sessionId: string;
}

// ── Client Event Map ──────────────────────────────────────

export interface ClientToServerEvents {
  lookAround: (payload: LookAroundPayload) => void;
  teleport: (payload: TeleportPayload) => void;
  routeSelected: (payload: RouteSelectedPayload) => void;
  heartbeat: (payload: HeartbeatPayload) => void;
  sessionStart: (payload: SessionStartPayload) => void;
  sessionEnd: (payload: SessionEndPayload) => void;
}

// ── Server Event Map ──────────────────────────────────────

export interface ServerToClientEvents {
  positionUpdate: (payload: PositionUpdatePayload) => void;
  speedUpdate: (payload: SpeedUpdatePayload) => void;
  junctionDetected: (payload: JunctionDetectedPayload) => void;
  teleportComplete: (payload: TeleportCompletePayload) => void;
  routeConfirmed: (payload: RouteConfirmedPayload) => void;
  connectionState: (payload: ConnectionStatePayload) => void;
  heartbeatAck: (payload: HeartbeatAckPayload) => void;
  error: (payload: { code: string; message: string }) => void;
}

// ── Unreal Engine WebSocket Contract ─────────────────────

export interface UnrealInboundMessage {
  type:
    | 'SET_SPEED'
    | 'SET_CAMERA'
    | 'TELEPORT'
    | 'SELECT_ROUTE'
    | 'PING';
  payload: UnrealSetSpeed | UnrealSetCamera | UnrealTeleport | UnrealSelectRoute | UnrealPing;
  messageId: string;
  timestamp: number;
}

export interface UnrealSetSpeed {
  speedMs: number;
  acceleration: number; // 0–1 smoothing factor
}

export interface UnrealSetCamera {
  yaw: number;
  pitch: number;
  interpolationMs: number;
}

export interface UnrealTeleport {
  hotspotId: string;
  fadeOutMs: number;
  fadeInMs: number;
}

export interface UnrealSelectRoute {
  routeId: string;
  junctionId: string;
}

export interface UnrealPing {
  serverTime: number;
}

export interface UnrealOutboundMessage {
  type:
    | 'POSITION_UPDATE'
    | 'JUNCTION_DETECTED'
    | 'TELEPORT_COMPLETE'
    | 'ROUTE_CONFIRMED'
    | 'PONG';
  payload: unknown;
  messageId: string;
  timestamp: number;
}
