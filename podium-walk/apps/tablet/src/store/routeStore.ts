import { create } from 'zustand';
import type { Route, JunctionDetectedPayload } from '../types';

interface RouteState {
  routes: Route[];
  activeRouteId: string | null;
  currentJunction: JunctionDetectedPayload | null;
  junctionTimeoutAt: number | null;
  pendingRouteId: string | null;

  // Actions
  setRoutes: (routes: Route[]) => void;
  setActiveRoute: (routeId: string | null) => void;
  setJunction: (junction: JunctionDetectedPayload | null) => void;
  setPendingRoute: (routeId: string | null) => void;
  clearJunction: () => void;
}

export const useRouteStore = create<RouteState>()((set) => ({
  routes: [],
  activeRouteId: null,
  currentJunction: null,
  junctionTimeoutAt: null,
  pendingRouteId: null,

  setRoutes: (routes) => set({ routes }),
  setActiveRoute: (activeRouteId) => set({ activeRouteId }),
  setJunction: (junction) =>
    set({
      currentJunction: junction,
      junctionTimeoutAt: junction
        ? Date.now() + junction.timeoutSeconds * 1000
        : null,
    }),
  setPendingRoute: (pendingRouteId) => set({ pendingRouteId }),
  clearJunction: () =>
    set({ currentJunction: null, junctionTimeoutAt: null, pendingRouteId: null }),
}));
