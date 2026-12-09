import { build } from 'esbuild'
import { copyFile, readFile, writeFile } from 'node:fs/promises'

const directory = '../../.tmp/test-extension'
const manifest = JSON.parse(await readFile('../version-lens/extension.json', 'utf8'))
// The test server loads only the fixture extension, so supply the JSON file association.
manifest.languages = [{ id: 'json', extensions: ['.json'] }]

await build({
  bundle: true,
  entryPoints: [
    { in: 'mock-extension.js', out: manifest.browser.replace(/\.js$/, '') },
    { in: 'mock-registry-worker.js', out: manifest.rpc[0].url.replace(/\.js$/, '') },
  ],
  external: ['electron', 'node:*'],
  format: 'esm',
  outdir: directory,
  platform: 'browser',
})
await writeFile(`${directory}/extension.json`, JSON.stringify(manifest))
await copyFile(`../version-lens/${manifest.icon}`, `${directory}/${manifest.icon}`)

await writeFile(`${directory}/dist/policy-probe.txt`, 'reachable')
