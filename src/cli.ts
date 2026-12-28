import { readFile } from 'node:fs/promises';

import pkg from '../package.json';
import { mdtocs } from './index';

export interface CliIO {
  isTTY?: boolean;
  stdin: AsyncIterable<string | Buffer>;
  stdout: { write(chunk: string): unknown };
  stderr: { write(chunk: string): unknown };
}

const USAGE = `Usage: mdtocs [file]

Generate a Markdown table of contents from a file or stdin.

Arguments:
  file  Markdown file to read (reads stdin if omitted or "-")

Options:
  -h, --help     Show help
  -v, --version  Show version
`;

/**
 * Runs the command-line interface.
 *
 * @param args - The command-line arguments.
 * @param io - The input and output streams.
 * @returns - The exit code.
 */
export async function runCli(args: string[], io: CliIO): Promise<number> {
  if (args.length > 1) {
    io.stderr.write('mdtocs: expected at most one file\n');
    return 1;
  }

  const file = args.at(0);

  if (file === '-h' || file === '--help') {
    io.stdout.write(USAGE);
    return 0;
  }

  if (file === '-v' || file === '--version') {
    io.stdout.write(pkg.version + '\n');
    return 0;
  }

  if (file !== undefined && file !== '-' && file.startsWith('-')) {
    io.stderr.write(`mdtocs: unknown option: ${file}\n`);
    return 1;
  }

  if (file === undefined && io.isTTY) {
    io.stderr.write(USAGE);
    return 1;
  }

  try {
    const markdown =
      file === undefined || file === '-'
        ? await readStdin(io.stdin)
        : await readFile(file, 'utf8');
    io.stdout.write(mdtocs(markdown));
    return 0;
  } catch (error) {
    io.stderr.write(`mdtocs: ${String(error)}\n`);
    return 1;
  }
}

/**
 * Reads all text from stdin.
 *
 * @param stdin - The input stream.
 * @returns - The stdin text.
 */
async function readStdin(
  stdin: AsyncIterable<string | Buffer>,
): Promise<string> {
  let text = '';
  for await (const chunk of stdin) {
    text += String(chunk);
  }
  return text;
}
