const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" };

export interface TextBlock {
  kind: 'heading' | 'paragraph' | 'arabic';
  text: string;
}

/** Turns the simple HTML used by the tafsir API into plain blocks. */
export function htmlToBlocks(html: string): TextBlock[] {
  return html
    .replace(/<sup[^>]*>.*?<\/sup>/gs, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .split(/(?=<(?:h[1-6]|p|div)\b)|<\/(?:h[1-6]|p|div)>/i)
    .map((part) => {
      const text = part
        .replace(/<[^>]+>/g, '')
        .replace(/&(#?\w+);/g, (all, name: string) => ENTITIES[name] ?? all)
        .trim();
      const arabic = (text.match(/[\u0600-\u06FF]/g) ?? []).length;
      const letters = (text.match(/\p{L}/gu) ?? []).length;
      const kind: TextBlock['kind'] = /^<h[1-6]/i.test(part) ? 'heading' : letters && arabic / letters > 0.8 ? 'arabic' : 'paragraph';
      return { kind, text };
    })
    .filter((b) => b.text.length > 0);
}

export const stripHtml = (html: string) =>
  htmlToBlocks(html)
    .map((b) => b.text)
    .join('\n');
