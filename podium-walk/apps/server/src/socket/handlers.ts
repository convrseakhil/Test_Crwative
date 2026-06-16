// ─────────────────────────────────────────────────────────
// PODIUM WALK — Socket.IO Event Handlers
// ─────────────────────────────────────────────────────────

import type { Socket, Server } from 'socket.io';
import type {
  ClientToServerEvents,
  ServerToClientEvents,
  LookAroundPayload,
  TeleportPayload,
  RouteSelectedPayload,
  HeartbeatPayload,
  SessionStartPayload,
} from '../types';
import type { SessionManager } from '../services/SessionManager';
import type { UnrealBridge } from '../services/UnrealBridge';
import { RateLimiter } from '../middleware/rateLimiter';

type PodiumSocket = Socket<ClientToServerEvents, ServerToClientEvents>;
type PodiumServer = Server<ClientToServerEvents, ServerToClientEvents>;

// Rate limiters
const lookLimiter = new RateLimiter(1_000, 40);    // 40 look events/sec
const teleportLimiter = new RateLimiter(5_000, 2); // 2 teleports/5s
const routeLimiter = new RateLimiter(2_000, 3);    // 3 route selects/2s

export function registerHandlers(
  socket: PodiumSocket,
  io: PodiumServer,
  sessions: SessionManager,
  unreal: UnrealBridge
) {
  const socketId = socket.id;

  // ── Session Start ─────────────────────────────────────

  socket.on('sessionStart', (payload: SessionStartPayload) => {
    sessions.register({
      socketId,
      sessionId: payload.sessionId,
      deviceId: payload.deviceId,
      appVersion: payload.appVersion,
      connectedAt: Date.now(),
      lastHeartbeat: Date.now(),
      roomId: `session:${payload.sessionId}`,
    });

    socket.join(`session:${payload.sessionId}`);

    socket.emit('connectionState', {
      status: 'connected',
      unrealConnected: unreal.connected,
      treadmillConnected: false, // wired to treadmill service
      sessionId: payload.sessionId,
      timestamp: Date.now(),
    });

    console.log(`[Handler] sessionStart ${payload.sessionId}`);
  });

  // ── Look Around ───────────────────────────────────────

  socket.on('lookAround', (payload: LookAroundPayload) => {
    if (!lookLimiter.allow(socketId)) return;
    if (!validateLook(payload)) {
      socket.emit('error', { code: 'INVALID_LOOK', message: 'Invalid yaw/pitch values.' });
      return;
    }

    unreal.setCamera({
      yaw: payload.yaw,
      pitch: payload.pitch,
      interpolationMs: 80,
    });
  });

  // ── Teleport ──────────────────────────────────────────

  socket.on('teleport', (payload: TeleportPayload) => {
    if (!teleportLimiter.allow(socketId)) {
      socket.emit('error', { code: 'RATE_LIMITED', message: 'Too many teleport requests.' });
      return;
    }
    if (!payload.hotspotId || typeof payload.hotspotId !== 'string') {
      socket.emit('error', { code: 'INVALID_TELEPORT', message: 'Invalid hotspot ID.' });
      return;
    }

    unreal.teleport({
      hotspotId: payload.hotspotId,
      fadeOutMs: 500,
      fadeInMs: 500,
    });

    console.log(`[Handler] teleport → ${payload.hotspotId}`);
  });

  // ── Route Selected ────────────────────────────────────

  socket.on('routeSelected', (payload: RouteSelectedPayload) => {
    if (!routeLimiter.allow(socketId)) {
      socket.emit('error', { code: 'RATE_LIMITED', message: 'Too many route requests.' });
      return;
    }
    if (!payload.routeId || !payload.junctionId) {
      socket.emit('error', { code: 'INVALID_ROUTE', message: 'Missing route or junction ID.' });
      return;
    }

    unreal.selectRoute({
      routeId: payload.routeId,
      junctionId: payload.junctionId,
    });

    console.log(`[Handler] routeSelected ${payload.routeId} at ${payload.junctionId}`);
  });

  // ── Heartbeat ─────────────────────────────────────────

  socket.on('heartbeat', (payload: HeartbeatPayload) => {
    sessions.heartbeat(socketId);
    const latencyMs = Date.now() - payload.clientTime;
    socket.emit('heartbeatAck', {
      serverTime: Date.now(),
      latencyMs,
      sessionId: payload.sessionId,
    });
  });

  // ── Session End / Disconnect ──────────────────────────

  socket.on('sessionEnd', () => {
    sessions.remove(socketId);
    socket.disconnect(true);
  });

  socket.on('disconnect', (reason) => {
    sessions.remove(socketId);
    lookLimiter.clear(socketId);
    teleportLimiter.clear(socketId);
    routeLimiter.clear(socketId);
    console.log(`[Handler] disconnect ${socketId}: ${reason}`);
  });
}

// ── Validators ────────────────────────────────────────────

function validateLook(p: LookAroundPayload): boolean {
  return (
    typeof p.yaw === 'number' &&
    typeof p.pitch === 'number' &&
    p.yaw >= -360 &&
    p.yaw <= 360 &&
    p.pitch >= -90 &&
    p.pitch <= 90
  );
}
