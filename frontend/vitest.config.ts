import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  // vite-tsconfig-paths plugin types may diverge from vitest's bundled vite types
  plugins: [tsconfigPaths()] as never,
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/tests/setupTests.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/**', '.next/**', 'vitest.config.ts'],
    },
    exclude: ['node_modules/**', '.next/**'],
  },
});
