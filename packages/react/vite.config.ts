import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';

/** `Card.module.css` + `.header` -> `vc-card__header`, stable and readable for consumers. */
function generateScopedName(name: string, filename: string): string {
  const file = filename.split('?')[0]?.split('/').pop() ?? '';
  const component = file.replace(/\.module\.css$/, '').toLowerCase();
  return `vc-${component}__${name}`;
}

export default defineConfig({
  plugins: [
    react(),
    dts({ tsconfigPath: './tsconfig.build.json', include: ['src'], entryRoot: 'src' }),
  ],
  css: { modules: { generateScopedName } },
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: () => 'index.js',
      cssFileName: 'styles',
    },
    cssCodeSplit: false,
    sourcemap: true,
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
    },
  },
});
