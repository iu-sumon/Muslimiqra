let stopCurrent: (() => void) | null = null;

/** Only one thing speaks at a time. Call this before playing: it stops whatever else in the app was playing. */
export function takeOver(stop: () => void) {
  if (stopCurrent !== stop) stopCurrent?.();
  stopCurrent = stop;
}
