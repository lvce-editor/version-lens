import { fileURLToPath } from 'node:url'

// Test against the released workers that provide the Extension Code Lens APIs.
export default {
  onlyExtension: '../../.tmp/test-extension',
  serverPath: fileURLToPath(import.meta.resolve('@lvce-editor/server/src/server.js')),
  testPath: '.',
  link: [
    fileURLToPath(new URL('../', import.meta.resolve('@lvce-editor/editor-worker'))),
    fileURLToPath(new URL('../', import.meta.resolve('@lvce-editor/extension-management-worker'))),
  ],
}
