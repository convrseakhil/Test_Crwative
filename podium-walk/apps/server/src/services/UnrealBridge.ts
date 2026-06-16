// ─────────────────────────────────────────────────────────
// PODIUM WALK — Unreal Engine WebSocket Bridge
// ─────────────────────────────────────────────────────────

import WebSocket from 'ws';
import { v4 as uuid } from 'uuid';
import type {
  UnrealInboundMessage,
  UnrealOutboundMessage,
  UnrealSetSpeed,
  UnrealSetCamera,
  UnrealTeleport,
  UnrealSelectRoute,
} from '../types';

type UnrealEventHandler = (msg: UnrealOutboundMessage) => void;

export class UnrealBridge {
  private ws: WebSocket | null = null;
  private handlers: UnrealEventHandler[] = [];
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private _connected = false;

  constructor(
    private readonly url: string,
    private readonly reconnectMs = 5_000,
    private readonly pingMs = 10_000
  ) {}

  connect() {
    if (this.ws) return;
    this.tryConnect();
  }

  private tryConnect() {
    console.log('[UnrealBridge] Connecting to', this.url);
    this.ws = new WebSocket(this.url);

    this.ws.on('open', () => {
      console.log('[UnrealBridge] Connected');
      this._connected = true;
      this.startPing();
    });

    this.ws.on('message', (raw) => {
      try {
        const msg: UnrealOutboundMessage = JSON.parse(raw.toString());
        this.handlers.forEach((h) => h(msg));
      } catch {
        console.warn('[UnrealBridge] Invalid JSON from UE');
      }
    });

    this.ws.on('close', () => {
      console.warn('[UnrealBridge] Disconnected — scheduling reconnect');
      this._connected = false;
      this.ws = null;
      this.stopPing();
      this.scheduleReconnect();
    });

    this.ws.on('error', (err) => {
      console.error('[UnrealBridge] Error:', err.message);
    });
  }

  private scheduleReconnect() {
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.tryConnect();
    }, this.reconnectMs);
  }

  private startPing() {
    this.stopPing();
    this.pingTimer = setInterval(() => {
      this.send({ type: 'PING', payload: { serverTime: Date.now() } });
    }, this.pingMs);
  }

  private stopPing() {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private send(msg: Omit<UnrealInboundMessage, 'messageId' | 'timestamp'>) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    const full: UnrealInboundMessage = {
      ...msg,
      messageId: uuid(),
      timestamp: Date.now(),
    } as UnrealInboundMessage;
    this.ws.send(JSON.stringify(full));
  }

  // ── Public API ────────────────────────────────────────

  setSpeed(payload: UnrealSetSpeed) {
    this.send({ type: 'SET_SPEED', payload });
  }

  setCamera(payload: UnrealSetCamera) {
    this.send({ type: 'SET_CAMERA', payload });
  }

  teleport(payload: UnrealTeleport) {
    this.send({ type: 'TELEPORT', payload });
  }

  selectRoute(payload: UnrealSelectRoute) {
    this.send({ type: 'SELECT_ROUTE', payload });
  }

  onMessage(handler: UnrealEventHandler) {
    this.handlers.push(handler);
    return () => {
      this.handlers = this.handlers.filter((h) => h !== handler);
    };
  }

  get connected() {
    return this._connected;
  }

  disconnect() {
    this.stopPing();
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.ws?.close();
    this.ws = null;
  }
}
