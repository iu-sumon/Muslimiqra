/** The first letter of a name. Keeps a joined Bangla letter whole with its vowel sign: প্রিয়া gives প্রি, not প্. */
export const firstLetter = (name: string) =>
  (/^\P{M}(?:\u200D?\u09CD\u200D?[\u0995-\u09B9\u09DC-\u09DF]|\p{M})*/u.exec(name.trim())?.[0] ?? '').toUpperCase();
