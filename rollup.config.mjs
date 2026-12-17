import sass from 'rollup-plugin-sass';
import typescript from 'rollup-plugin-typescript2';
import pkg from './package.json' with { type: 'json' };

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
  plugins: [sass({ insert: true }), typescript()],
  external: ['react', 'react-dom', 'react/jsx-runtime'],
};
