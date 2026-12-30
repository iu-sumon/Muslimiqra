import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

type Listener = (now: Date) => void;

const listeners = new Set<Listener>();
let timer: ReturnType<typeof setInterval> | undefined;
let watchingAppState = false;

const emit = () => {
  const now = new Date();
  listeners.forEach((listener) => listener(now));
};

function update() {
  const shouldRun = listeners.size > 0 && AppState.currentState !== 'background';
  if (shouldRun && !timer) timer = setInterval(emit, 1000);
  if (!shouldRun && timer) {
    clearInterval(timer);
    timer = undefined;
  }
}

/** One shared once-a-second timer for the whole app. It stops while the app is in the background. */
export function subscribeToTicker(listener: Listener): () => void {
  if (!watchingAppState) {
    watchingAppState = true;
    AppState.addEventListener('change', (state) => {
      update();
      if (state === 'active') emit();
    });
  }
  listeners.add(listener);
  update();
  return () => {
    listeners.delete(listener);
    update();
  };
}

/** The current time, re-rendering once per `step`. Use it in small leaf components such as countdowns. */
export function useNow(step = 1000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(
    () =>
      subscribeToTicker((tick) =>
        setNow((previous) =>
          Math.floor(tick.getTime() / step) === Math.floor(previous.getTime() / step) ? previous : tick,
        ),
      ),
    [step],
  );
  return now;
}
