import terser from '@rollup/plugin-terser';
import typescript from '@rollup/plugin-typescript';

/**
 * Build rollup config for development (default) or production (minify = true).
 */
const config = (minify = false) => ({
  input: 'src/index.ts',
  output: {
    file: `umd/mdtocs${minify ? '.min' : ''}.js`,
    format: 'umd',
    name: 'mdtocs',
    sourcemap: true,
  },
  plugins: [
    typescript({
      include: 'src/**/*.ts',
      module: 'es2015',
      moduleResolution: 'bundler',
    }),
    minify && terser(),
  ],
});

export default [config(), config(true)];
