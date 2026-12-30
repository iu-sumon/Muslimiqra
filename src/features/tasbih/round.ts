/** Without a target, the ring goes round once every hundred. */
const OPEN_ROUND = 100;
/** More parts than this would be too thin to see. */
const MAX_PARTS = 100;

/**
 * Where a count stands in its round. A finished round stays full until the next tap starts a new one.
 * The ring has one part for each count, or a hundred parts when the round is longer than that.
 */
export function getRound(count: number, target: number) {
  const size = target || OPEN_ROUND;
  const done = count > 0 && count % size === 0 ? size : count % size;
  const parts = Math.min(size, MAX_PARTS);
  return {
    done,
    left: size - done,
    rounds: Math.floor(count / size),
    parts,
    // The last part waits for the last tap, and the first tap always shows.
    filled: done === size ? parts : done ? Math.min(parts - 1, Math.max(1, Math.floor((done * parts) / size))) : 0,
  };
}
