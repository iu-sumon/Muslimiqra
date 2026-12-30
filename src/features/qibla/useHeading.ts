import { useCallback, useEffect, useState } from 'react';
import { AppState, Platform } from 'react-native';
import * as Location from 'expo-location';

export type HeadingState =
  | { status: 'starting' | 'denied' | 'unavailable' }
  | { status: 'ready'; heading: number; needsCalibration: boolean };

const NO_READING_MS = 4000;

/** Compass heading from true north. Stops when the screen closes or the app goes to the background. */
export function useHeading(): HeadingState & { retry: () => void } {
  const [state, setState] = useState<HeadingState>({ status: Platform.OS === 'web' ? 'unavailable' : 'starting' });
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let cancelled = false;
    let subscription: Location.LocationSubscription | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const stop = () => {
      clearTimeout(timer);
      subscription?.remove();
      subscription = null;
    };
    const start = async () => {
      try {
        const { granted } = await Location.requestForegroundPermissionsAsync();
        if (cancelled) return;
        if (!granted) return setState({ status: 'denied' });
        timer = setTimeout(() => setState((s) => (s.status === 'ready' ? s : { status: 'unavailable' })), NO_READING_MS);
        const next = await Location.watchHeadingAsync((h) => {
          if (cancelled) return;
          // Without a position fix the phone cannot correct for magnetic declination and reports -1.
          const heading = h.trueHeading >= 0 ? h.trueHeading : h.magHeading;
          setState({ status: 'ready', heading, needsCalibration: h.accuracy <= 1 });
        });
        if (cancelled) next.remove();
        else subscription = next;
      } catch {
        if (!cancelled) setState({ status: 'unavailable' });
      }
    };
    void start();
    const appState = AppState.addEventListener('change', (status) => {
      if (status === 'background') stop();
      else if (status === 'active' && !subscription) void start();
    });
    return () => {
      cancelled = true;
      stop();
      appState.remove();
    };
  }, [attempt]);

  return { ...state, retry };
}
