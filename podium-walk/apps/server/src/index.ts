// ─────────────────────────────────────────────────────────
// PODIUM WALK — Central Sync Server
// ─────────────────────────────────────────────────────────

import http from 'http';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents } from './types';
import { SessionManager } from './services/SessionManager';
import { UnrealBridge } from './services/UnrealBridge';
import { registerHandlers } from './socket/handlers';

const PORT = parseInt(process.env.PORT ?? '3001', 10);
const UNREAL_WS_URL = process.env.UNREAL_WS_URL ?? 'ws://localhost:7001';
const HEARTBEAT_TIMEOUT_MS = parseInt(process.env.HEARTBEAT_TIMEOUT_MS ?? '30000', 10);
const CORS_ORIGINS = (process.env.CORS_ORIGINS ?? '*').split(',');

// ── Express ───────────────────────────────────────────────

const app = express();
app.use(cors({ origin: CORS_ORIGINS }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    clients: sessions.count,
    unrealConnected: unrealBridge.connected,
    uptime: process.uptime(),
    timestamp: Date.now(),
  });
});

app.get('/diagnostics', (_req, res) => {
  res.json({
    serverVersion: '1.0.0',
    uptime: process.uptime(),
    connectedClients: sessions.count,
    unrealConnected: unrealBridge.connected,
    treadmillConnected: false,
    environment: process.env.NODE_ENV ?? 'development',
  });
});

const httpServer = http.createServer(app);

// ── Socket.IO ─────────────────────────────────────────────

const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: { origin: CORS_ORIGINS, methods: ['GET', 'POST'] },
  pingTimeout: 20_000,
  pingInterval: 10_000,
  transports: ['websocket'],
});

// ── Services ──────────────────────────────────────────────

const sessions = new SessionManager();

const unrealBridge = new UnrealBridge(UNREAL_WS_URL, 5_000, 10_000);

// Forward Unreal messages to relevant clients
unrealBridge.onMessage((msg) => {
  switch (msg.type) {
    case 'POSITION_UPDATE': {
      const p = msg.payload as any;
      io.emit('positionUpdate', {
        x: p.x,
        y: p.y,
        z: p.z,
        rotation: p.yaw,
        timestamp: msg.timestamp,
      });
      break;
    }
    case 'JUNCTION_DETECTED': {
      io.emit('junctionDetected', msg.payload as any);
      break;
    }
    case 'TELEPORT_COMPLETE': {
      io.emit('teleportComplete', msg.payload as any);
      break;
    }
    case 'ROUTE_CONFIRMED': {
      io.emit('routeConfirmed', msg.payload as any);
      break;
    }
    case 'PONG': {
      // internal ping acknowledgement — no-op
      break;
    }
  }
});

// ── Socket Connection ─────────────────────────────────────

io.on('connection', (socket) => {
  console.log(`[Server] New connection: ${socket.id}`);
  registerHandlers(socket, io, sessions, unrealBridge);
});

// ── Stale Session Pruning ─────────────────────────────────

setInterval(() => {
  const pruned = sessions.pruneStale(HEARTBEAT_TIMEOUT_MS);
  if (pruned.length > 0) {
    console.log(`[Server] Pruned ${pruned.length} stale sessions`);
  }
}, 15_000);

// ── Treadmill Speed Relay ─────────────────────────────────
// In production, this connects to the treadmill serial/BLE interface.
// The stub below simulates a walking visitor for development.

let simSpeed = 0;
let simDistance = 0;

setInterval(() => {
  // Simulate gentle pace variation
  simSpeed = Math.max(0, Math.min(1.8, simSpeed + (Math.random() - 0.48) * 0.05));
  simDistance += simSpeed * 0.5; // 500ms tick

  const pace =
    simSpeed < 0.1 ? 'idle' :
    simSpeed < 0.6 ? 'slow' :
    simSpeed < 1.4 ? 'walk' : 'fast';

  io.emit('speedUpdate', {
    speedMs: parseFloat(simSpeed.toFixed(2)),
    speedKmh: parseFloat((simSpeed * 3.6).toFixed(2)),
    distanceM: parseFloat(simDistance.toFixed(1)),
    pace,
    timestamp: Date.now(),
  });

  // Also relay to Unreal
  unrealBridge.setSpeed({ speedMs: simSpeed, acceleration: 0.85 });
}, 500);

// ── Startup ───────────────────────────────────────────────

httpServer.listen(PORT, () => {
  console.log(`[Server] PODIUM WALK server running on :${PORT}`);
  console.log(`[Server] Unreal target: ${UNREAL_WS_URL}`);
  unrealBridge.connect();
});

// ── Graceful Shutdown ─────────────────────────────────────

process.on('SIGTERM', () => {
  console.log('[Server] SIGTERM — shutting down');
  unrealBridge.disconnect();
  httpServer.close(() => process.exit(0));
});
