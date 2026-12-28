import { defineConfig, type UserConfig } from 'tsdown';

const umd = (minify = false) =>
  ({
    entry: { mdtocs: 'src/index.ts' },
    format: 'umd' as const,
    globalName: 'mdtocs',
    outDir: 'umd',
    platform: 'neutral' as const,
    sourcemap: true,
    minify,
    outputOptions: {
      entryFileNames: `mdtocs${minify ? '.min' : ''}.js`,
    },
  }) satisfies UserConfig;

export default defineConfig([
  {
    entry: ['src/index.ts'],
    format: 'cjs',
    outDir: 'cjs',
    fixedExtension: false,
    dts: { sourcemap: true },
    sourcemap: true,
  },
  {
    entry: ['src/index.ts'],
    format: 'esm',
    outDir: 'esm',
    dts: { sourcemap: true },
    sourcemap: true,
  },
  {
    entry: { mdtocs: 'src/bin.ts' },
    format: 'cjs',
    outDir: 'bin',
    fixedExtension: false,
    platform: 'node',
    dts: false,
    sourcemap: true,
  },
  umd(),
  umd(true),
]);
