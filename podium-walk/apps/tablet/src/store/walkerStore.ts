import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { WorldPosition, CameraRotation, PaceLevel } from '../types';

interface WalkerState {
  position: WorldPosition;
  rotation: CameraRotation;
  speedMs: number;
  speedKmh: number;
  distanceM: number;
  pace: PaceLevel;

  // Actions
  updatePosition: (pos: WorldPosition) => void;
  updateRotation: (rot: CameraRotation) => void;
  updateSpeed: (speedMs: number, speedKmh: number, distanceM: number, pace: PaceLevel) => void;
  applyLookDelta: (dyaw: number, dpitch: number) => void;
}

const PITCH_CLAMP = 60; // degrees

export const useWalkerStore = create<WalkerState>()(
  subscribeWithSelector((set) => ({
    position: { x: 0, y: 0, z: 0 },
    rotation: { yaw: 0, pitch: 0 },
    speedMs: 0,
    speedKmh: 0,
    distanceM: 0,
    pace: 'idle',

    updatePosition: (position) => set({ position }),
    updateRotation: (rotation) => set({ rotation }),
    updateSpeed: (speedMs, speedKmh, distanceM, pace) =>
      set({ speedMs, speedKmh, distanceM, pace }),

    applyLookDelta: (dyaw, dpitch) =>
      set((s) => ({
        rotation: {
          yaw: (s.rotation.yaw + dyaw + 360) % 360,
          pitch: Math.max(-PITCH_CLAMP, Math.min(PITCH_CLAMP, s.rotation.pitch + dpitch)),
        },
      })),
  }))
);
