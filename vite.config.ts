import { pavementRuns } from './src/pavementWater.ts'
import { streetMaterials } from './tools/street-materials.mjs'
import { defineConfig } from 'vite'
import { version as packageVersion } from './package.json'
import { gameVersion } from './tools/version.mjs'

const version = gameVersion(packageVersion)

export default defineConfig({
  base: './',
  define: {
    __GAME_VERSION__: JSON.stringify(version),
    __PAVEMENT_RUNS__: JSON.stringify(pavementRuns()),
  },
  plugins: [
    streetMaterials(),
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
    rollupOptions: {
      output: {
        // Distinct URL from previously embedded files, even if the master is unchanged.
        assetFileNames: ({ names }) =>
          names.some((n) => /^f_[a-z]+\.glb$/.test(n))
            ? 'assets/[name]-m2-[hash][extname]'
            : 'assets/[name]-[hash][extname]',
        manualChunks: {
          graphics: ['three'],
          shopkit: ['./src/shops/kitData.ts', './src/shops/diningArt.ts'],
          streets: ['./src/blocks.ts', './src/station.ts'],
        },
      },
    },
  },
})
