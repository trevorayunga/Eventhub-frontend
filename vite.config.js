import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/tests/setup.js',
    // ASSUMED: this overrides VITE_API_URL from .env and from CI (checked by the commands below).
    // Tests talk to the mock server with relative URLs. A full http address in VITE_API_URL
    // (from a local .env or from CI) made the requests fail, so we empty it for tests only.
    env: { VITE_API_URL: '' },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/main.jsx', 'src/mocks/**', 'src/tests/**'],
      // TODO: raise all four to 75 once the team has written tests
      thresholds: { lines: 0, functions: 0, branches: 0, statements: 0 },
    },
  },
})
