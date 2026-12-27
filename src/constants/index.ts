/**
 * @see {@link https://www.markdownguide.org/basic-syntax/}
 * @see {@link https://regexr.com/}
 */
export const AUTOLINK_REGEX = /<([a-z][a-z\d+.-]*:[^\s<>]+)>/gi;
export const CODE_FENCE_REGEX = /^ {0,3}(`{3,}|~{3,})(.*)$/;
export const HEADINGS_REGEX = /^(#{1,6}[ \t].+)$|^(.+[\r\n][=-]{3,})$/gm;
export const HEADING_REGEX = /^(#+)[ \t](.+)$|^(.+)[\r\n]([=-])/;
export const INLINE_MARKDOWN_REGEX =
  /!?\[([^\]]*)\](?:\((?:[^()]|\([^()]*\))*\)|\[[^\]]*\])/g;
export const INVALID_FRAGMENT_REGEX = /[^a-zA-Z0-9_-]/g;
export const WHITESPACE_REGEX = /\s/;

export const BLANK = '';
export const HYPHEN = '-';
export const NEWLINE = '\n';
const SPACE = ' ';

export const INDENT = SPACE.repeat(2);
export const BULLET = HYPHEN + SPACE;
