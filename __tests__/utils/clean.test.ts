import { clean } from '../../src/utils/clean';

describe('parse', () => {
  it.each([
    '```\n```',
    '```\n```\n',
    '```py\n```',
    '```py\n# comment\n```',
    '```markdown\n\n\n```',
    '```\n```\n```\n```',
    '````md\n```\n# comment\n```\n````',
    '  ~~~md\r\n```\r\n# comment\r\n  ~~~~  ',
    '~~~\n~~~sh\n# comment\n~~~',
    '~~~\n# unclosed',
  ])('removes code block', (markdown) => {
    expect(clean(markdown)).toBe('');
  });

  it('preserves inline backticks after a backtick run', () => {
    const markdown = '```not a fence```\n# Heading';
    expect(clean(markdown)).toBe(markdown);
  });
});
