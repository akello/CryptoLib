import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'

const root = new URL('../', import.meta.url).pathname
const dist = join(root, 'dist')
const assetsDir = join(dist, 'assets')

async function filesBelow(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? filesBelow(path) : [path]
  }))
  return files.flat()
}

const assets = await filesBelow(assetsDir)
const precache = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  ...assets.map((path) => `./${relative(dist, path).split(sep).join('/')}`),
]
const template = await readFile(join(root, 'public', 'sw.js'), 'utf8')
if (!template.includes('const PRECACHE = []')) throw new Error('PRECACHE placeholder is missing')
await writeFile(join(dist, 'sw.js'), template.replace('const PRECACHE = []', `const PRECACHE = ${JSON.stringify(precache, null, 2)}`))
console.log(`Service worker: ${precache.length} shell files precached`)
