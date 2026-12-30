/** A run of verses shown as one block in reading mode. Both ends are included. */
export interface Passage {
  /** Page of the Madani mushaf. */
  page: number;
  from: number;
  to: number;
}

/** Splits a surah where the printed page turns. `pages` holds the page of each verse, in order. */
export function passagesByPage(pages: readonly number[]): Passage[] {
  const passages: Passage[] = [];
  pages.forEach((page, i) => {
    const last = passages.at(-1);
    if (last?.page === page) last.to = i + 1;
    else passages.push({ page, from: i + 1, to: i + 1 });
  });
  return passages;
}

/** One block for each verse, for reading with the translation. */
export const passagesByVerse = (pages: readonly number[]): Passage[] => pages.map((page, i) => ({ page, from: i + 1, to: i + 1 }));

export const passageOf = (passages: readonly Passage[], ayah: number) => Math.max(0, passages.findIndex((p) => ayah >= p.from && ayah <= p.to));
