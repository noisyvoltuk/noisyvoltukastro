import raw from '../data/wanted.md?raw';

export type WantedItem = { song: string; notes: string };

/** Lines "- Song name - what to try" from src/data/wanted.md. Other lines are ignored. */
export const wanted: WantedItem[] = raw
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => /^[-*]\s+\S/.test(l))
  .map((l) => {
    const text = l.replace(/^[-*]\s+/, '');
    const m = text.match(/^(.*?)\s+[-–—]\s+(.*)$/);
    return m ? { song: m[1].trim(), notes: m[2].trim() } : { song: text, notes: '' };
  });
