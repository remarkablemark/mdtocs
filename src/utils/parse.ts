import {
  AUTOLINK_REGEX,
  HEADING_REGEX,
  HEADINGS_REGEX,
  HYPHEN,
  INLINE_MARKDOWN_REGEX,
  INVALID_FRAGMENT_REGEX,
  WHITESPACE_REGEX,
} from '../constants';
import type { Fragments, Heading } from '../types';

/**
 * Parses headings from Markdown.
 *
 * @param markdown - The Markdown.
 * @returns - The headings.
 */
export function parse(markdown: string): Heading[] {
  const headings = markdown.match(HEADINGS_REGEX);

  if (headings === null) {
    return [];
  }

  const fragments = Object.create(null) as Fragments;
  const initialValue: Heading[] = [];

  return headings.reduce((accumulator, heading) => {
    const [level, text] = getHeadingLevelAndText(heading);

    if (level && text) {
      accumulator.push({
        level,
        text,
        fragment: createFragment(text, fragments),
      });
    }

    return accumulator;
  }, initialValue);
}

/**
 * Gets heading level and text.
 *
 * @param heading - The Markdown heading.
 * @returns - The heading level and text.
 */
function getHeadingLevelAndText(heading: string): [] | [number, string] {
  const headingMatch = heading.match(HEADING_REGEX);

  /* istanbul ignore next */
  if (headingMatch === null) {
    return [];
  }

  const [
    ,
    headingLevel,
    headingText,
    headingTextAlternate,
    headingLevelAlternate,
  ] = headingMatch;

  let text;
  let level;

  // Heading level 1
  // ===
  // Heading level 2
  // ---
  if (headingLevelAlternate) {
    level = headingLevelAlternate === HYPHEN ? 2 : 1;
    text = headingTextAlternate.trim();

    // # Heading level 1
    // ...
    // ###### Heading level 6
  } else {
    level = headingLevel.length;
    text = headingText.trim();
  }

  text = normalize(text);

  if (!text) {
    return [];
  }

  return [level, text];
}

/**
 * Flattens inline Markdown links, images, and autolinks to their visible text.
 *
 * @param text - The heading text.
 * @returns - The normalized text.
 */
function normalize(text: string): string {
  return text
    .replace(INLINE_MARKDOWN_REGEX, '$1')
    .replace(INLINE_MARKDOWN_REGEX, '$1')
    .replace(AUTOLINK_REGEX, '$1');
}

/**
 * Creates fragment from heading text.
 *
 * @param text - The heading text.
 * @param fragments - The fragment to count map.
 * @returns - The fragment.
 */
function createFragment(text: string, fragments: Fragments): string {
  const fragment = stripEmphasis(text)
    .toLowerCase()
    .split(WHITESPACE_REGEX)
    .join('-')
    .replace(INVALID_FRAGMENT_REGEX, '');

  const count = fragments[fragment];

  if (count) {
    fragments[fragment]++;
    return fragment + HYPHEN + String(count);
  }

  fragments[fragment] = 1;
  return fragment;
}

/**
 * Strips paired underscore emphasis delimiters in a single linear pass.
 *
 * @param text - The heading text.
 * @returns - The text without paired emphasis underscores.
 */
function stripEmphasis(text: string): string {
  const chars = text.split('');
  let openStart = -1;
  let openEnd = -1;

  for (let index = 0; index < text.length;) {
    if (text[index] !== '_' || text[index - 1] === '\\') {
      index++;
      continue;
    }

    let end = index + 1;
    while (text[end] === '_') {
      end++;
    }

    if (openStart < 0) {
      if (index === 0 || !/[\\\w]/.test(text[index - 1])) {
        openStart = index;
        openEnd = end;
      }
    } else if (end === text.length || !/[\\\w]/.test(text[end])) {
      chars.fill('', openStart, openEnd);
      chars.fill('', index, end);
      openStart = -1;
    }

    index = end;
  }

  return chars.join('');
}
