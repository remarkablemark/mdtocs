import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { mdtocs } from '../src';

// eslint-disable-next-line @typescript-eslint/no-empty-function
const noop = () => {};

describe('error', () => {
  it.each([undefined, null, 0, 1, {}, [], noop, new Date(), Symbol()])(
    'throws when first argument=%s',
    (value) => {
      expect(() => {
        mdtocs(value as string);
      }).toThrow('First argument must be a string');
    },
  );
});

describe('mdtocs', () => {
  it('numbers duplicate fragments that match object properties', () => {
    expect(mdtocs('# Constructor\n# Constructor\n# \\_\\_proto\\_\\_')).toBe(
      '- [Constructor](#constructor)\n- [Constructor](#constructor-1)\n- [\\_\\_proto\\_\\_](#__proto__)\n',
    );
  });

  it.each([
    [
      'inline link',
      '# [Link](https://example.com) heading',
      '- [Link heading](#link-heading)\n',
    ],
    [
      'link with parentheses',
      '# [Link](https://en.wikipedia.org/wiki/Foo_(bar))',
      '- [Link](#link)\n',
    ],
    ['reference link', '# [Link][ref]', '- [Link](#link)\n'],
    [
      'autolink',
      '# Autolink <https://example.com> heading',
      '- [Autolink https://example.com heading](#autolink-httpsexamplecom-heading)\n',
    ],
    [
      'image',
      '# ![alt text](image.png) heading',
      '- [alt text heading](#alt-text-heading)\n',
    ],
    [
      'linked image',
      '# [![alt](image.png)](https://example.com) heading',
      '- [alt heading](#alt-heading)\n',
    ],
    [
      'underscore italic',
      '# _Italic_ heading',
      '- [_Italic_ heading](#italic-heading)\n',
    ],
    [
      'underscore bold',
      '# __Bold__ and _italic_',
      '- [__Bold__ and _italic_](#bold-and-italic)\n',
    ],
    [
      'underscore inside emphasis',
      '# _foo_bar_ heading',
      '- [_foo_bar_ heading](#foo_bar-heading)\n',
    ],
    [
      'mid-string emphasis',
      '# a _middle_ b',
      '- [a _middle_ b](#a-middle-b)\n',
    ],
    ['unmatched underscore', '# _unmatched', '- [_unmatched](#_unmatched)\n'],
    [
      'intraword double underscore',
      '# foo__bar__',
      '- [foo__bar__](#foo__bar__)\n',
    ],
    [
      'literal underscore',
      '# foo_bar heading',
      '- [foo_bar heading](#foo_bar-heading)\n',
    ],
    [
      'escaped underscore',
      '# \\_escaped\\_ heading',
      '- [\\_escaped\\_ heading](#_escaped_-heading)\n',
    ],
    [
      'combined formatting',
      '# **Bold** *italic* [link](https://example.com) ![image](image.png)',
      '- [**Bold** *italic* link image](#bold-italic-link-image)\n',
    ],
  ])('normalizes %s heading', (_name, markdown, expected) => {
    expect(mdtocs(markdown)).toBe(expected);
  });

  it('ignores headings in tilde fences but keeps the next heading', () => {
    expect(mdtocs('~~~sh\n# comment\n~~~\n# API')).toBe('- [API](#api)\n');
  });

  it('returns empty string for markdown with no headings', async () => {
    const markdown = await readFile(
      resolve(__dirname, '__fixtures__/no-headings.md'),
      'utf8',
    );
    expect(mdtocs(markdown)).toBe('');
  });

  it.each([
    ['single heading', '# Heading'],
    [
      'all heading levels',
      `# Heading 1
## Heading 2
### Heading 3
#### Heading 4
##### Heading 5
###### Heading 6`,
    ],
    [
      'alternative headings',
      `
Heading 1
===
Heading 2
---
Heading 1
=========
Heading 2
---------
`,
    ],
    [
      'nested heading',
      `
## Heading 2
#### Heading 4
# Heading 1
### Heading 3
##### Heading 5
###### Heading 6
`,
    ],
    ['heading with invalid characters', '# ˙eådin©! @ #'],
    ['heading with bold text', '# **Bold heading**'],
    [
      'headings with the same fragment',
      `
# A Heading
# A Heading
## a heading?
## A HEADING!
`,
    ],
  ])('generates table of contents for markdown with %s', (_type, markdown) => {
    expect(mdtocs(markdown)).toMatchSnapshot();
  });

  it('generates table of contents for markdown with headings', async () => {
    const markdown = await readFile(
      resolve(__dirname, '__fixtures__/headings.md'),
      'utf8',
    );
    expect(mdtocs(markdown)).toMatchSnapshot();
  });
});
