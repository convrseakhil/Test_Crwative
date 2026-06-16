import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { ConnectionStatus, ServerDiagnostics } from '../types';

interface ConnectionState {
  status: ConnectionStatus;
  unrealConnected: boolean;
  treadmillConnected: boolean;
  sessionId: string | null;
  latencyMs: number;
  lastHeartbeat: number;
  reconnectAttempts: number;
  diagnostics: ServerDiagnostics | null;

  // Actions
  setStatus: (status: ConnectionStatus) => void;
  setSystemConnections: (unreal: boolean, treadmill: boolean) => void;
  setSessionId: (id: string) => void;
  recordHeartbeat: (latencyMs: number) => void;
  incrementReconnect: () => void;
  resetReconnect: () => void;
  setDiagnostics: (d: ServerDiagnostics) => void;
}

export const useConnectionStore = create<ConnectionState>()(
  subscribeWithSelector((set) => ({
    status: 'disconnected',
    unrealConnected: false,
    treadmillConnected: false,
    sessionId: null,
    latencyMs: 0,
    lastHeartbeat: 0,
    reconnectAttempts: 0,
    diagnostics: null,

    setStatus: (status) => set({ status }),
    setSystemConnections: (unreal, treadmill) =>
      set({ unrealConnected: unreal, treadmillConnected: treadmill }),
    setSessionId: (id) => set({ sessionId: id }),
    recordHeartbeat: (latencyMs) =>
      set({ latencyMs, lastHeartbeat: Date.now() }),
    incrementReconnect: () =>
      set((s) => ({ reconnectAttempts: s.reconnectAttempts + 1 })),
    resetReconnect: () => set({ reconnectAttempts: 0 }),
    setDiagnostics: (diagnostics) => set({ diagnostics }),
  }))
);
