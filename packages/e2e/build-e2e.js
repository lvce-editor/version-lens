import { build } from 'esbuild'
import { copyFile, readFile, writeFile } from 'node:fs/promises'

const directory = '../../.tmp/test-extension'
const manifest = JSON.parse(await readFile('../version-lens/extension.json', 'utf8'))
// The test server loads only the fixture extension, so supply the JSON file association.
manifest.languages = [{ id: 'json', extensions: ['.json'] }]

await build({
  bundle: true,
  entryPoints: ['mock-extension.js'],
  external: ['electron', 'node:*'],
  format: 'esm',
  outfile: `${directory}/${manifest.browser}`,
  platform: 'browser',
})
await writeFile(`${directory}/extension.json`, JSON.stringify(manifest))
await copyFile(`../version-lens/${manifest.icon}`, `${directory}/${manifest.icon}`)

await writeFile(`${directory}/dist/policy-probe.txt`, 'reachable')
