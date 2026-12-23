import { readFileSync } from 'node:fs'
import packages from '../src/packages.json' with { type: 'json' }

const release = JSON.parse(readFileSync(process.argv[2], 'utf8'))
if (!/^v\d+\.\d+\.\d+$/.test(release.tag_name)) throw Error('Expected a stable vX.Y.Z release')
const version = release.tag_name.slice(1)
const available = new Set(release.assets.map(asset => asset.name))
for (const { file } of Object.values(packages).flat()) {
  const name = `Pookie-${version}-${file}`
  if (!available.has(name)) throw Error('Missing release asset: ' + name)
}
console.log('VITE_POOKIE_VERSION=' + version)
