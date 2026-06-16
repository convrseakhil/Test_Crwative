import { create } from 'zustand';
import type { Hotspot, TeleportStatus } from '../types';

interface HotspotState {
  hotspots: Hotspot[];
  selectedHotspot: Hotspot | null;
  teleportStatus: TeleportStatus;
  teleportError: string | null;

  // Actions
  setHotspots: (hotspots: Hotspot[]) => void;
  selectHotspot: (hotspot: Hotspot | null) => void;
  setTeleportStatus: (status: TeleportStatus, error?: string) => void;
  clearTeleport: () => void;
}

export const useHotspotStore = create<HotspotState>()((set) => ({
  hotspots: [],
  selectedHotspot: null,
  teleportStatus: 'idle',
  teleportError: null,

  setHotspots: (hotspots) => set({ hotspots }),
  selectHotspot: (selectedHotspot) => set({ selectedHotspot }),
  setTeleportStatus: (teleportStatus, error) =>
    set({ teleportStatus, teleportError: error ?? null }),
  clearTeleport: () =>
    set({ selectedHotspot: null, teleportStatus: 'idle', teleportError: null }),
}));
