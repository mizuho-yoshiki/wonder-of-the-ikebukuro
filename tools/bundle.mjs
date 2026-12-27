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
    ...['019', '020', '021', '022', '023', '024', '026', '027', '029', '040', '042', '050'].map(
      (x) => 'refs/' + x + '.jpg',
    ),
  ]
  const names = new Set()
  for (const f of await readdir(join(root, 'dist'), { withFileTypes: true, recursive: true })) {
    const src = join(f.parentPath, f.name)
    const name = src.slice(join(root, 'dist').length + 1).replaceAll('\\', '/')
    if (f.isDirectory()) continue
    if (
      !f.isFile() ||
      (!required.includes(name) &&
        !/^assets\/(?:belStreet|ringStreet|shopStreet|westStreet|foodStreet)-[\w-]+\.webp$/.test(name) &&
        !/^assets\/(?:owndays|cafeStudy|izakayaStudy|drugStudy)-[\w-]+\.glb$/.test(name) &&
        !/^assets\/(?:opticianGallery|studyGallery|meshopt_decoder\.module|shopkit)-[\w-]+\.js$/.test(name) &&
        !/^assets\/(?:faces|graphics|streets|index)-[\w-]+\.(?:webp|js|css)$/.test(name))
    )
      throw Error('未確認の配信ファイル ' + name)
    names.add(name)
    await copyFile(src, join(site, name))
  }
  for (const n of required) if (!names.has(n)) throw Error('ファイルがありません ' + n)
  if ((await readFile(join(site, 'version.json'), 'utf8')) !== JSON.stringify({ version }))
    throw Error('配信するバージョンが package.json と一致しません。再ビルドしてください。')
  await writeFile(
    join(output, 'config.json'),
    JSON.stringify({
      version: 3,
      routes: [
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
  return { count: names.size, version }
}
