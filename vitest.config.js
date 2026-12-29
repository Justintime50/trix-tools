import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    coverage: {
      include: ['index.js', 'lib/**'],
      reporter: ['text', 'lcov'],
    },
  },
});
