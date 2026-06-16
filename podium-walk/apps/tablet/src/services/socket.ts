// ─────────────────────────────────────────────────────────
// PODIUM WALK — Socket.IO Client Service
// ─────────────────────────────────────────────────────────

import { io, Socket } from 'socket.io-client';
import { v4 as uuid } from 'uuid';
import type {
  ClientToServerEvents,
  ServerToClientEvents,
  LookAroundPayload,
  TeleportPayload,
  RouteSelectedPayload,
} from '../types';
import { useConnectionStore } from '../store/connectionStore';
import { useWalkerStore } from '../store/walkerStore';
import { useRouteStore } from '../store/routeStore';
import { useHotspotStore } from '../store/hotspotStore';
import { useUIStore } from '../store/uiStore';

type PodiumSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

const SERVER_URL = process.env.EXPO_PUBLIC_SERVER_URL ?? 'http://localhost:3001';
const HEARTBEAT_INTERVAL_MS = 5_000;
const LOOK_THROTTLE_MS = 50; // ~20fps to server

class SocketService {
  private socket: PodiumSocket | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private lookThrottleTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingLook: { yaw: number; pitch: number } | null = null;
  readonly deviceId: string = uuid();
  readonly appVersion = '1.0.0';

  connect() {
    if (this.socket?.connected) return;

    this.socket = io(SERVER_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1_000,
      reconnectionDelayMax: 30_000,
      timeout: 10_000,
    }) as PodiumSocket;

    this.registerHandlers();
  }

  disconnect() {
    this.stopHeartbeat();
    this.socket?.disconnect();
    this.socket = null;
  }

  // ── Outbound ─────────────────────────────────────────

  sendLookAround(yaw: number, pitch: number) {
    this.pendingLook = { yaw, pitch };

    if (this.lookThrottleTimer) return;

    this.lookThrottleTimer = setTimeout(() => {
      this.lookThrottleTimer = null;
      if (!this.pendingLook || !this.socket?.connected) return;
      const sessionId = useConnectionStore.getState().sessionId;
      if (!sessionId) return;

      const payload: LookAroundPayload = {
        ...this.pendingLook,
        sessionId,
        timestamp: Date.now(),
      };
      this.socket.emit('lookAround', payload);
      this.pendingLook = null;
    }, LOOK_THROTTLE_MS);
  }

  sendTeleport(hotspotId: string) {
    const sessionId = useConnectionStore.getState().sessionId;
    if (!this.socket?.connected || !sessionId) return;

    const payload: TeleportPayload = {
      hotspotId,
      sessionId,
      timestamp: Date.now(),
    };
    this.socket.emit('teleport', payload);
    useHotspotStore.getState().setTeleportStatus('pending');
  }

  sendRouteSelected(routeId: string, junctionId: string) {
    const sessionId = useConnectionStore.getState().sessionId;
    if (!this.socket?.connected || !sessionId) return;

    const payload: RouteSelectedPayload = {
      routeId,
      junctionId,
      sessionId,
      timestamp: Date.now(),
    };
    this.socket.emit('routeSelected', payload);
    useRouteStore.getState().setPendingRoute(routeId);
  }

  // ── Inbound Handlers ─────────────────────────────────

  private registerHandlers() {
    const s = this.socket!;

    s.on('connect', () => {
      const conn = useConnectionStore.getState();
      conn.setStatus('connected');
      conn.resetReconnect();
      const sessionId = conn.sessionId ?? uuid();
      conn.setSessionId(sessionId);

      s.emit('sessionStart', {
        sessionId,
        deviceId: this.deviceId,
        appVersion: this.appVersion,
      });

      this.startHeartbeat(sessionId);
    });

    s.on('disconnect', () => {
      useConnectionStore.getState().setStatus('disconnected');
      this.stopHeartbeat();
    });

    s.on('connect_error', () => {
      useConnectionStore.getState().setStatus('reconnecting');
      useConnectionStore.getState().incrementReconnect();
    });

    s.on('connectionState', (payload) => {
      useConnectionStore
        .getState()
        .setSystemConnections(payload.unrealConnected, payload.treadmillConnected);
    });

    s.on('positionUpdate', (payload) => {
      useWalkerStore.getState().updatePosition({
        x: payload.x,
        y: payload.y,
        z: payload.z,
      });
      useWalkerStore.getState().updateRotation({ yaw: payload.rotation, pitch: 0 });
    });

    s.on('speedUpdate', (payload) => {
      useWalkerStore
        .getState()
        .updateSpeed(payload.speedMs, payload.speedKmh, payload.distanceM, payload.pace);
    });

    s.on('junctionDetected', (payload) => {
      useRouteStore.getState().setJunction(payload);
      useUIStore.getState().openModal('routeSelection');
    });

    s.on('teleportComplete', (payload) => {
      if (payload.success) {
        useHotspotStore.getState().setTeleportStatus('complete');
        setTimeout(() => useHotspotStore.getState().clearTeleport(), 2000);
      } else {
        useHotspotStore.getState().setTeleportStatus('error', payload.errorMessage);
        useUIStore.getState().addToast({
          type: 'error',
          title: 'Teleport Failed',
          body: payload.errorMessage ?? 'Please try again.',
        });
      }
    });

    s.on('routeConfirmed', (payload) => {
      if (payload.success) {
        useRouteStore.getState().setActiveRoute(payload.routeId);
        useRouteStore.getState().clearJunction();
        useUIStore.getState().closeModal();
      } else {
        useUIStore.getState().addToast({
          type: 'error',
          title: 'Route Error',
          body: payload.errorMessage ?? 'Could not select that route.',
        });
      }
    });

    s.on('heartbeatAck', (payload) => {
      useConnectionStore.getState().recordHeartbeat(payload.latencyMs);
    });

    s.on('error', ({ code, message }) => {
      console.error('[Socket Error]', code, message);
      useUIStore.getState().addToast({
        type: 'error',
        title: `Error (${code})`,
        body: message,
      });
    });
  }

  // ── Heartbeat ─────────────────────────────────────────

  private startHeartbeat(sessionId: string) {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (!this.socket?.connected) return;
      this.socket.emit('heartbeat', {
        sessionId,
        timestamp: Date.now(),
        clientTime: Date.now(),
      });
    }, HEARTBEAT_INTERVAL_MS);
  }

  private stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  get isConnected() {
    return this.socket?.connected ?? false;
  }
}

export const socketService = new SocketService();
