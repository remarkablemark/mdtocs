import { BLANK, CODE_FENCE_REGEX } from '../constants';

/**
 * Cleans Markdown.
 *
 * @param markdown - The raw Markdown.
 * @returns - The cleaned Markdown.
 */
export function clean(markdown: string): string {
  let fence = BLANK;
  return markdown
    .replace(/^.+$/gm, (line) => {
      const match = line.match(CODE_FENCE_REGEX);
      if (fence) {
        // A closing fence must use the same marker and be at least as long.
        if (match && match[1].startsWith(fence) && !match[2].trim()) {
          fence = BLANK;
        }
        return BLANK;
      }

      if (match && (match[1].startsWith('~') || !match[2].includes('`'))) {
        fence = match[1];
        return BLANK;
      }
      return line;
    })
    .trim();
}
