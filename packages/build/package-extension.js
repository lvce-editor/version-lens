import { packageExtension } from '@lvce-editor/package-extension'
import { copyFile, mkdir, rm } from 'node:fs/promises'

const staging = '../../.tmp/package'
await rm(staging, { recursive: true, force: true })
await mkdir(`${staging}/dist`, { recursive: true })
for (const file of ['LICENSE', 'README.md', 'thirdpartynotices.txt', 'dist/main.js', 'dist/registryWorker.js']) {
  await copyFile(`../../${file}`, `${staging}/${file}`)
}

await copyFile('../version-lens/extension.json', `${staging}/extension.json`)

await packageExtension({
  highestCompression: true,
  inDir: staging,
  outFile: '../../.tmp/version-lens.tar.br',
})
