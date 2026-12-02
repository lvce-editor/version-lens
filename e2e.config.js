import { fileURLToPath } from 'node:url'

// Test against the released workers that provide the Extension Code Lens APIs.
export default {
  link: [
    fileURLToPath(new URL('../', import.meta.resolve('@lvce-editor/editor-worker'))),
    fileURLToPath(new URL('../', import.meta.resolve('@lvce-editor/extension-management-worker'))),
  ],
}
