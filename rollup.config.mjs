import { readFileSync } from 'node:fs';
import sass from 'rollup-plugin-sass';
import typescript from 'rollup-plugin-typescript2';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

// The component uses hooks, so mark it as a Client Component for React Server
// Components frameworks (e.g. Next.js App Router). Must be the first statement.
const banner = "'use client';";

export default {
  input: 'src/index.tsx',
  output: [
    {
      file: pkg.main,
      format: 'cjs',
      exports: 'default',
      sourcemap: true,
      banner,
    },
    {
      file: pkg.module,
      format: 'esm',
      sourcemap: true,
      banner,
    },
  ],
  plugins: [sass({ api: 'modern', insert: true }), typescript()],
  external: ['react', 'react-dom', 'react/jsx-runtime'],
};
