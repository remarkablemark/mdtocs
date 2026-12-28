import { resolve } from 'node:path';
import { Readable } from 'node:stream';

import pkg from '../package.json';
import { type CliIO, runCli } from '../src/cli';

function createIO(chunks: (string | Buffer)[] = [], isTTY = false) {
  const output = { stdout: '', stderr: '' };
  const io: CliIO = {
    isTTY,
    stdin: Readable.from(chunks),
    stdout: {
      write(chunk) {
        output.stdout += chunk;
      },
    },
    stderr: {
      write(chunk) {
        output.stderr += chunk;
      },
    },
  };
  return { io, output };
}

describe('runCli', () => {
  it.each(['-h', '--help'])('shows help for %s', async (flag) => {
    const { io, output } = createIO();
    expect(await runCli([flag], io)).toBe(0);
    expect(output.stdout).toContain('Usage: mdtocs [file]');
    expect(output.stderr).toBe('');
  });

  it.each(['-v', '--version'])('shows version for %s', async (flag) => {
    const { io, output } = createIO();
    expect(await runCli([flag], io)).toBe(0);
    expect(output.stdout).toBe(`${pkg.version}\n`);
    expect(output.stderr).toBe('');
  });

  it('rejects more than one file', async () => {
    const { io, output } = createIO();
    expect(await runCli(['a.md', 'b.md'], io)).toBe(1);
    expect(output.stdout).toBe('');
    expect(output.stderr).toBe('mdtocs: expected at most one file\n');
  });

  it('rejects unknown options', async () => {
    const { io, output } = createIO();
    expect(await runCli(['--unknown'], io)).toBe(1);
    expect(output.stdout).toBe('');
    expect(output.stderr).toBe('mdtocs: unknown option: --unknown\n');
  });

  it('shows usage and fails when no input is provided in a terminal', async () => {
    const { io, output } = createIO([], true);
    expect(await runCli([], io)).toBe(1);
    expect(output.stdout).toBe('');
    expect(output.stderr).toContain('Usage: mdtocs [file]');
  });

  it('reads Markdown from stdin when no file is provided', async () => {
    const { io, output } = createIO([
      '# Heading 1\n',
      Buffer.from('## Heading 2\n'),
    ]);
    expect(await runCli([], io)).toBe(0);
    expect(output.stdout).toBe(
      '- [Heading 1](#heading-1)\n  - [Heading 2](#heading-2)\n',
    );
    expect(output.stderr).toBe('');
  });

  it('reads Markdown from stdin with an empty stream', async () => {
    const { io, output } = createIO();
    expect(await runCli([], io)).toBe(0);
    expect(output.stdout).toBe('');
    expect(output.stderr).toBe('');
  });

  it('reads Markdown from stdin when the file is "-"', async () => {
    const { io, output } = createIO(['# Heading\n']);
    expect(await runCli(['-'], io)).toBe(0);
    expect(output.stdout).toBe('- [Heading](#heading)\n');
  });

  it('reads Markdown from a file', async () => {
    const { io, output } = createIO();
    const file = resolve(__dirname, '__fixtures__/headings.md');
    expect(await runCli([file], io)).toBe(0);
    expect(output.stdout).toBe(
      [
        '          - [Heading level 6](#heading-level-6)',
        '  - [Heading with tab](#heading-with-tab)',
        '  - [Heading with spaces](#heading-with-spaces)',
        '    - [Heading 3](#heading-3)',
        '      - [Heading 4](#heading-4)',
        '- [Heading 1](#heading-1)',
        '- [Heading level 1](#heading-level-1)',
        '- [Heading Level 1!](#heading-level-1-1)',
        '- [Alternate heading Level 1](#alternate-heading-level-1)',
        '  - [Alternate  heading  level  2](#alternate--heading--level--2)',
        '  - [###](#)',
        '- [#](#-1)',
        '',
      ].join('\n'),
    );
    expect(output.stderr).toBe('');
  });

  it('reports file read errors', async () => {
    const { io, output } = createIO();
    const file = resolve(__dirname, '__fixtures__/missing.md');
    expect(await runCli([file], io)).toBe(1);
    expect(output.stdout).toBe('');
    expect(output.stderr).toMatch(/^mdtocs: Error: ENOENT/u);
  });
});
