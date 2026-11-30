import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Network } from '@capacitor/network';

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    let mounted = true;

    const handleOnline = () => {
      if (mounted) setIsOnline(true);
    };
    const handleOffline = () => {
      if (mounted) setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    let removeCapListener: (() => Promise<void>) | undefined;

    if (Capacitor.isNativePlatform()) {
      Network.getStatus()
        .then((status) => {
          if (mounted) setIsOnline(status.connected);
        })
        .catch(() => {
          // Keep navigator.onLine fallback
        });

      Network.addListener('networkStatusChange', (status) => {
        if (mounted) setIsOnline(status.connected);
      })
        .then((handle) => {
          removeCapListener = () => handle.remove();
        })
        .catch(() => {
          // Ignore listener setup errors
        });
    }

    return () => {
      mounted = false;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (removeCapListener) {
        void removeCapListener();
      }
    };
  }, []);

  return { isOnline };
}
