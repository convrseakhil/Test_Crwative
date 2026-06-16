import { create } from 'zustand';
import type { ModalType, ToastMessage } from '../types';

interface UIState {
  activeModal: ModalType;
  toasts: ToastMessage[];
  isDevMode: boolean;
  mapViewport: { zoom: number; offsetX: number; offsetY: number };

  // Actions
  openModal: (modal: ModalType) => void;
  closeModal: () => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
  toggleDevMode: () => void;
  setMapViewport: (v: Partial<UIState['mapViewport']>) => void;
}

let toastSeq = 0;

export const useUIStore = create<UIState>()((set) => ({
  activeModal: null,
  toasts: [],
  isDevMode: false,
  mapViewport: { zoom: 1, offsetX: 0, offsetY: 0 },

  openModal: (activeModal) => set({ activeModal }),
  closeModal: () => set({ activeModal: null }),

  addToast: (toast) => {
    const id = `toast-${++toastSeq}`;
    set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
    const duration = toast.durationMs ?? 3500;
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, duration);
  },

  removeToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  toggleDevMode: () => set((s) => ({ isDevMode: !s.isDevMode })),

  setMapViewport: (v) =>
    set((s) => ({ mapViewport: { ...s.mapViewport, ...v } })),
}));
