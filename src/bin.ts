#!/usr/bin/env node

import { runCli } from './cli';

void runCli(process.argv.slice(2), {
  isTTY: process.stdin.isTTY,
  stdin: process.stdin,
  stdout: process.stdout,
  stderr: process.stderr,
}).then((code) => {
  process.exitCode = code;
});
