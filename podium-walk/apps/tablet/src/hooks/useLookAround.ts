import { useCallback, useRef } from 'react';
import { useWalkerStore } from '../store/walkerStore';
import { socketService } from '../services/socket';

const SENSITIVITY_YAW = 0.25;
const SENSITIVITY_PITCH = 0.18;

export function useLookAround() {
  const applyLookDelta = useWalkerStore((s) => s.applyLookDelta);
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  const onTouchMove = useCallback(
    (x: number, y: number) => {
      if (!lastPos.current) {
        lastPos.current = { x, y };
        return;
      }
      const dx = x - lastPos.current.x;
      const dy = y - lastPos.current.y;
      lastPos.current = { x, y };

      const dyaw = dx * SENSITIVITY_YAW;
      const dpitch = dy * SENSITIVITY_PITCH;

      applyLookDelta(dyaw, dpitch);

      const { yaw, pitch } = useWalkerStore.getState().rotation;
      socketService.sendLookAround(
        (yaw + dyaw + 360) % 360,
        Math.max(-60, Math.min(60, pitch + dpitch))
      );
    },
    [applyLookDelta]
  );

  const onTouchEnd = useCallback(() => {
    lastPos.current = null;
  }, []);

  return { onTouchMove, onTouchEnd };
}
