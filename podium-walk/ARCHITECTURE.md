# PODIUM WALK — System Architecture

## Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         PHYSICAL SPACE                              │
│                                                                     │
│   ┌──────────────┐          ┌──────────────────────────────────┐   │
│   │   TREADMILL  │──speed──▶│         CENTRAL SERVER           │   │
│   └──────────────┘          │        Node.js + Socket.IO        │   │
│                             │            :3001                  │   │
│   ┌──────────────┐          │                                   │   │
│   │  TABLET APP  │◀────────▶│  Session   Rate     Heartbeat    │   │
│   │ (iPad Pro)   │  Socket  │  Manager   Limiter  Monitor      │   │
│   │ React Native │          │                                   │   │
│   └──────────────┘          └──────────────┬──────────────────┘   │
│                                            │ WebSocket             │
│   ┌──────────────────────────────────────┐ │                       │
│   │       LARGE DISPLAY (4K/8K)          │ ▼                       │
│   │  ┌─────────────────────────────────┐ │ ┌──────────────────┐   │
│   │  │     UNREAL ENGINE 5             │◀──│  UnrealBridge    │   │
│   │  │   Real-time walkthrough         │ │ │  WebSocket       │   │
│   │  │   Camera control               │ │ │  :7001           │   │
│   │  │   Teleport system              │ │ └──────────────────┘   │
│   │  │   Junction detection           │ │                         │
│   │  └─────────────────────────────────┘ │                         │
│   └──────────────────────────────────────┘                         │
└─────────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

### Tablet App
- Primary visitor controller interface
- Look-around touchpad (sends yaw/pitch to server → UE5)
- Minimap with real-time position
- Teleport destination browser
- Route selection (auto-presented at junctions)
- Connection status + battery

### Central Server
- Single source of truth for session state
- Validates + rate-limits all tablet commands
- Bridges tablet ↔ Unreal Engine
- Relays treadmill speed to UE5
- Prunes stale sessions

### Unreal Engine
- Authoritative position / world state
- Responds to: SET_SPEED, SET_CAMERA, TELEPORT, SELECT_ROUTE
- Emits: POSITION_UPDATE, JUNCTION_DETECTED, TELEPORT_COMPLETE, ROUTE_CONFIRMED

### Treadmill Layer
- Connects over serial/BLE to server
- Emits speed (m/s) at ~10Hz
- Server relays to UE5 + tablet

---

## Socket Event Flow

### Look Around
```
Visitor drags on tablet
  → tablet throttles to 20fps
  → emits lookAround { yaw, pitch }
  → server validates (range check)
  → server calls unreal.setCamera()
  → UE5 smoothly interpolates camera
```

### Teleport
```
Visitor selects hotspot + confirms
  → tablet emits teleport { hotspotId }
  → server validates hotspot exists
  → server calls unreal.teleport()
  → UE5 fades out → moves → fades in
  → UE5 emits TELEPORT_COMPLETE
  → server emits teleportComplete to tablet
  → tablet shows success state
```

### Junction
```
UE5 reaches junction node
  → UE5 emits JUNCTION_DETECTED { routes[] }
  → server emits junctionDetected to all tablet clients
  → tablet auto-opens RouteSelection screen
  → visitor selects route + confirms
  → tablet emits routeSelected { routeId, junctionId }
  → server calls unreal.selectRoute()
  → UE5 emits ROUTE_CONFIRMED
  → server relays to tablet
  → tablet closes RouteSelection
```

---

## Unreal Engine WebSocket Contract

### Server → Unreal (Inbound)

```json
// SET_SPEED
{
  "type": "SET_SPEED",
  "payload": { "speedMs": 1.2, "acceleration": 0.85 },
  "messageId": "uuid",
  "timestamp": 1718000000000
}

// SET_CAMERA
{
  "type": "SET_CAMERA",
  "payload": { "yaw": 45.0, "pitch": -5.0, "interpolationMs": 80 },
  "messageId": "uuid",
  "timestamp": 1718000000000
}

// TELEPORT
{
  "type": "TELEPORT",
  "payload": { "hotspotId": "waterfall-plaza", "fadeOutMs": 500, "fadeInMs": 500 },
  "messageId": "uuid",
  "timestamp": 1718000000000
}

// SELECT_ROUTE
{
  "type": "SELECT_ROUTE",
  "payload": { "routeId": "route-b", "junctionId": "jct-001" },
  "messageId": "uuid",
  "timestamp": 1718000000000
}
```

### Unreal → Server (Outbound)

```json
// POSITION_UPDATE  (emit at ~20Hz)
{
  "type": "POSITION_UPDATE",
  "payload": { "x": 124.5, "y": 0.0, "z": 89.2, "yaw": 45.0 },
  "messageId": "uuid",
  "timestamp": 1718000000000
}

// JUNCTION_DETECTED
{
  "type": "JUNCTION_DETECTED",
  "payload": {
    "junctionId": "jct-001",
    "routes": [
      {
        "routeId": "route-a",
        "label": "Waterfall Plaza",
        "description": "Head towards the central water feature.",
        "previewImageUrl": "https://...",
        "estimatedDistanceM": 320,
        "estimatedDurationSec": 180,
        "direction": "left"
      },
      {
        "routeId": "route-b",
        "label": "Retail Boulevard",
        "description": "Explore the premium retail precinct.",
        "previewImageUrl": "https://...",
        "estimatedDistanceM": 250,
        "estimatedDurationSec": 140,
        "direction": "right"
      }
    ],
    "position": { "x": 124.5, "y": 0.0, "z": 89.2 },
    "timeoutSeconds": 30
  },
  "messageId": "uuid",
  "timestamp": 1718000000000
}

// TELEPORT_COMPLETE
{
  "type": "TELEPORT_COMPLETE",
  "payload": {
    "hotspotId": "waterfall-plaza",
    "position": { "x": 300.0, "y": 0.0, "z": 200.0 },
    "success": true
  },
  "messageId": "uuid",
  "timestamp": 1718000000000
}
```

---

## State Management (Zustand)

| Store           | Owns                                               |
|----------------|----------------------------------------------------|
| connectionStore | status, sessionId, latency, unreal/treadmill state |
| walkerStore     | position, rotation, speed, distance, pace          |
| hotspotStore    | hotspot list, selected hotspot, teleport status    |
| routeStore      | routes, active route, junction, pending selection  |
| uiStore         | active modal, toasts, dev mode, map viewport       |

---

## Error Handling Matrix

| Error                    | UX Behaviour                                     |
|--------------------------|--------------------------------------------------|
| Network disconnect       | Toast warning → auto-reconnect loop              |
| Server restart           | Socket reconnects with exponential backoff       |
| Treadmill disconnected   | Speed drops to 0 → "Treadmill offline" status chip |
| Invalid teleport ID      | Toast error → clear teleport state               |
| Invalid route            | Toast error → keep junction modal open           |
| UE5 not responding       | "Display offline" status chip → retry bridge     |
| Junction timeout         | Auto-close modal → continue straight             |

---

## Security Recommendations

1. **Auth** — Issue signed JWT per session (short-lived, device-bound)
2. **TLS** — WSS + HTTPS everywhere, never plain WS in production
3. **Rate limiting** — Per-socket limits on all write events (implemented)
4. **Input validation** — All payloads validated server-side before forwarding
5. **CORS** — Allowlist only known tablet origins
6. **Unreal firewall** — UE5 WebSocket should only accept from server IP
7. **Secrets** — Never expose server env vars to the tablet
8. **Session expiry** — Heartbeat timeout prunes ghost sessions

---

## Scalability Recommendations

For single-gallery deployment (1 tablet, 1 UE5, 1 treadmill):
- Current architecture is sufficient
- Single Node.js process, no DB required

For multi-bay / multi-gallery:
1. Add Redis adapter to Socket.IO for horizontal scaling
2. Store session/route state in Redis (TTL-based)
3. One UnrealBridge instance per bay, namespaced by room
4. Use Socket.IO rooms to isolate bays
5. Prometheus + Grafana for latency monitoring

---

## Production Deployment

```
┌─────────────────────────────────┐
│          Gallery Network         │
│  ┌──────────────────────────┐   │
│  │   Mac Mini / NUC Server  │   │
│  │   Node.js :3001 (PM2)    │   │
│  │   nginx → SSL termination│   │
│  └──────────┬───────────────┘   │
│             │ Local LAN          │
│  ┌──────────┴───────────────┐   │
│  │   Unreal Engine PC       │   │
│  │   WS :7001 (local only)  │   │
│  │   4K/8K output           │   │
│  └──────────────────────────┘   │
│                                  │
│  iPad Pro ─── WiFi 6 ────────▶  │
│  (Tablet App)                    │
└─────────────────────────────────┘
```

**PM2 config:** `pm2 start dist/index.js --name podium-server -i 1`
**iOS deploy:** Expo EAS Build → Ad-hoc provisioning for gallery iPad
**Monitoring:** `/health` endpoint → UptimeRobot or Datadog
