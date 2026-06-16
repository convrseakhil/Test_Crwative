import type { ConnectedClient } from '../types';

export class SessionManager {
  private clients = new Map<string, ConnectedClient>(); // socketId → client
  private sessions = new Map<string, string>(); // sessionId → socketId

  register(client: ConnectedClient) {
    this.clients.set(client.socketId, client);
    this.sessions.set(client.sessionId, client.socketId);
    console.log(`[Session] Registered ${client.sessionId} (${client.socketId})`);
  }

  remove(socketId: string) {
    const client = this.clients.get(socketId);
    if (client) {
      this.sessions.delete(client.sessionId);
      this.clients.delete(socketId);
      console.log(`[Session] Removed ${client.sessionId}`);
    }
  }

  get(socketId: string): ConnectedClient | undefined {
    return this.clients.get(socketId);
  }

  getBySession(sessionId: string): ConnectedClient | undefined {
    const socketId = this.sessions.get(sessionId);
    return socketId ? this.clients.get(socketId) : undefined;
  }

  heartbeat(socketId: string) {
    const client = this.clients.get(socketId);
    if (client) client.lastHeartbeat = Date.now();
  }

  // Prune stale sessions — call periodically
  pruneStale(timeoutMs: number): string[] {
    const now = Date.now();
    const pruned: string[] = [];
    for (const [socketId, client] of this.clients) {
      if (now - client.lastHeartbeat > timeoutMs) {
        pruned.push(socketId);
        this.remove(socketId);
      }
    }
    return pruned;
  }

  get count() {
    return this.clients.size;
  }

  all(): ConnectedClient[] {
    return Array.from(this.clients.values());
  }
}
