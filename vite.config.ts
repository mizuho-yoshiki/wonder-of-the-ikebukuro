import { defineConfig } from 'vite'
import { version } from './package.json'

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'game-version',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'version.json',
          source: JSON.stringify({ version }),
        })
      },
    },
  ],
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: { output: { manualChunks: { graphics: ['three'] } } },
  },
})
