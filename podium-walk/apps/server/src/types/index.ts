export * from '../../../../packages/shared/types/events';
export * from '../../../../packages/shared/types/models';

export interface ConnectedClient {
  socketId: string;
  sessionId: string;
  deviceId: string;
  appVersion: string;
  connectedAt: number;
  lastHeartbeat: number;
  roomId: string;
}

export interface ServerConfig {
  port: number;
  corsOrigins: string[];
  heartbeatTimeoutMs: number;
  rateLimit: {
    lookAround: { windowMs: number; max: number };
    teleport: { windowMs: number; max: number };
    routeSelected: { windowMs: number; max: number };
  };
  unreal: {
    wsUrl: string;
    reconnectIntervalMs: number;
    pingIntervalMs: number;
  };
}
