import { useEffect } from 'react';
import { AppState } from 'react-native';
import { socketService } from '../services/socket';
import { useConnectionStore } from '../store/connectionStore';
import { useUIStore } from '../store/uiStore';

export function useConnectionGuard() {
  const status = useConnectionStore((s) => s.status);
  const addToast = useUIStore((s) => s.addToast);

  // Reconnect on app foreground
  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active' && !socketService.isConnected) {
        socketService.connect();
      }
    });
    return () => sub.remove();
  }, []);

  // Toast on disconnect/reconnect
  useEffect(() => {
    if (status === 'disconnected') {
      addToast({
        type: 'warning',
        title: 'Disconnected',
        body: 'Reconnecting to experience…',
        durationMs: 5000,
      });
    } else if (status === 'connected') {
      addToast({ type: 'success', title: 'Connected', durationMs: 2000 });
    }
  }, [status, addToast]);
}
