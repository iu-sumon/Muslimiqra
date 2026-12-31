/** Stars needed for each badge a child can earn. */
export const BADGES = [
  { key: 'badge1', picture: '🌱', stars: 5 },
  { key: 'badge2', picture: '⭐', stars: 20 },
  { key: 'badge3', picture: '🌙', stars: 50 },
  { key: 'badge4', picture: '🪔', stars: 100 },
  { key: 'badge5', picture: '🏆', stars: 200 },
] as const;

export const nextBadge = (stars: number) => BADGES.find((b) => b.stars > stars) ?? null;
