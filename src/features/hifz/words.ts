/**
 * Splits a verse into words for covering. The text itself is never changed: joining the parts with
 * spaces gives back the exact verse. Pause marks standing alone stay with the word before them.
 */
export function splitWords(verse: string): string[] {
  const words: string[] = [];
  for (const part of verse.split(' ')) {
    if (words.length && !/[\u0621-\u064A\u0671]/.test(part)) words[words.length - 1] += ` ${part}`;
    else words.push(part);
  }
  return words;
}
