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
    expect(mdtocs('# Constructor\n# Constructor\n# __proto__')).toBe(
      '- [Constructor](#constructor)\n- [Constructor](#constructor-1)\n- [__proto__](#__proto__)\n',
    );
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
