const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

export const toBanglaDigits = (text: string) => text.replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);

export const toLatinDigits = (text: string) =>
  text.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d))).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

export const toArabicDigits = (n: number) => String(n).replace(/\d/g, (d) => String.fromCharCode(0x0660 + Number(d)));

export const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);
