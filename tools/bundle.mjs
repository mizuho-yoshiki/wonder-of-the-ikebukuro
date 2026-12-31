import { sharedSurfaces, validSurface, streetBundle } from './street-materials.mjs'
import { addresses } from '../src/shops/frontSites.ts'
import { gameVersion } from './version.mjs'
import { join } from 'node:path'
import { readFile, readdir, copyFile, mkdir, writeFile } from 'node:fs/promises'
export async function stageGame(root, staging) {
  const version = gameVersion(JSON.parse(await readFile(join(root, 'package.json'), 'utf8')).version)
  const output = join(staging, '.vercel', 'output'),
    site = join(output, 'static')
  await mkdir(join(site, 'assets'), { recursive: true })
  await mkdir(join(site, 'refs'))
  const required = [
    'index.html',
    'version.json',
    'mark.svg',
    'city.json',
    'credits.html',
    ...sharedSurfaces.map((name) => 'assets/' + name),
    ...['019', '020', '021', '022', '023', '024', '026', '027', '029', '040', '042', '050'].map(
      (x) => 'refs/' + x + '.jpg',
    ),
  ]
  const streetAssets = new Set(addresses.map((a) => 'f_' + a.name))
  // Optional at runtime, required in a release. Match each named, hashed
  // trial asset exactly once. Do not widen the allowlist to arbitrary PNGs.
  const trialFiles = new Set([
    'cafeCounter.glb',
    'panel.js',
    'panel.css',
    'sound.js',
    'cafeLight.png',
    'ringStreet.webp',
    'cafeMurmur.mp3',
  ])
  const names = new Set()
  for (const f of await readdir(join(root, 'dist'), { withFileTypes: true, recursive: true })) {
    const src = join(f.parentPath, f.name)
    const name = src.slice(join(root, 'dist').length + 1).replaceAll('\\', '/')
    if (f.isDirectory()) continue
    const street = /^assets\/(f_[a-z]+)-[\w-]+\.glb$/.exec(name)?.[1]
    const trial = /^assets\/(cafeCounter|panel|sound|cafeLight|ringStreet|cafeMurmur)-[\w-]+(\.\w+)$/.exec(
      name,
    )
    if (
      !f.isFile() ||
      (!required.includes(name) &&
        !streetAssets.has(street) &&
        !(trial && trialFiles.delete(trial[1] + trial[2])) &&
        !/^assets\/(?:frontStreet|belStreet|shopStreet|westStreet|foodStreet)-[\w-]+\.webp$/.test(name) &&
        !/^assets\/(?:owndays|cafeStudy|izakayaStudy|drugStudy)-[\w-]+\.glb$/.test(name) &&
        !/^assets\/(?:frontGallery|studyMaterial|opticianGallery|studyGallery|GLTFLoader|meshopt_decoder\.module|shopkit)-[\w-]+\.js$/.test(
          name,
        ) &&
        !/^assets\/(?:faces|graphics|streets|index)-[\w-]+\.(?:webp|js|css)$/.test(name))
    )
      throw Error('未確認の配信ファイル ' + name)
    if (sharedSurfaces.includes(f.name) && !validSurface(f.name, await readFile(src)))
      throw Error('街路の共通素材が一致しません ' + name)
    if (street) {
      // Reconstruct from source at release time. This catches missing m2
      // suffixes, dropped offsets, out-of-date builds and skipped Vite hooks.
      const raw = await readFile(join(root, 'src', 'models', 'fronts', street + '.glb'))
      if (
        !/^assets\/f_[a-z]+-m2-[\w-]+\.glb$/.test(name) ||
        !streetBundle(raw).model.equals(await readFile(src))
      )
        throw Error('街路GLBが原本・配信仕様と一致しません ' + name)
    }
    if (street) streetAssets.delete(street)
    names.add(name)
    await copyFile(src, join(site, name))
  }
  if (trialFiles.size) throw Error('比較用ファイルがありません ' + [...trialFiles].join(', '))
  if (streetAssets.size) throw Error('未収録の街路モデル ' + [...streetAssets].join(', '))
  if (![...names].some((n) => /^assets\/frontStreet-[\w-]+\.webp$/.test(n)))
    throw Error('街路の遠景がありません')
  for (const n of required) if (!names.has(n)) throw Error('ファイルがありません ' + n)
  if ((await readFile(join(site, 'version.json'), 'utf8')) !== JSON.stringify({ version }))
    throw Error('配信するバージョンが package.json と一致しません。再ビルドしてください。')
  await writeRouting(output)
  return { count: names.size, version }
}

// Prebuilt deployments use Build Output API routes instead of vercel.json.
export async function writeRouting(output) {
  await writeFile(
    join(output, 'config.json'),
    JSON.stringify({
      version: 3,
      routes: [
        ...sharedSurfaces.map((name) => ({
          src: '^/assets/' + name.replace('.', '\\.') + '$',
          headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
          continue: true,
        })),
        {
          src: '^/(.*\\.html|version\\.json|city\\.json)?$',
          headers: { 'Cache-Control': 'no-cache' },
          continue: true,
        },
        { src: '^/$', dest: '/index.html' },
        { handle: 'filesystem' },
      ],
    }),
  )
}
