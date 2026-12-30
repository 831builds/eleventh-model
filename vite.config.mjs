import { fileURLToPath } from 'node:url';
export default {
  resolve: { alias: { three: fileURLToPath(new URL('src/three.ts', import.meta.url)) } },
  build: { outDir: 'dist', minify: false, lib: { entry: 'src/index.ts', formats: ['es'], fileName: () => 'prologue.js' } },
};
