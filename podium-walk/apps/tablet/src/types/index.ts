// Re-export shared types + tablet-specific extensions
export * from '../../../../packages/shared/types/events';
export * from '../../../../packages/shared/types/models';

// ── Navigation ────────────────────────────────────────────

export type RootStackParamList = {
  Home: undefined;
  Minimap: undefined;
  Teleport: undefined;
  RouteSelection: { junctionId: string };
  Settings: undefined;
};

// ── UI State ──────────────────────────────────────────────

export type ModalType = 'teleport' | 'minimap' | 'routeSelection' | 'settings' | null;

export interface ToastMessage {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  body?: string;
  durationMs?: number;
}

// ── Gesture ───────────────────────────────────────────────

export interface DragVector {
  dx: number;
  dy: number;
  velocityX: number;
  velocityY: number;
}

// ── Minimap ───────────────────────────────────────────────

export interface MapViewport {
  zoom: number;
  offsetX: number;
  offsetY: number;
}
