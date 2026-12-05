import { activate as activateExtensionApi, registerCommand, registerHoverProvider } from '@lvce-editor/api'
import { provideCodeLenses } from './parts/ProvideCodeLenses/ProvideCodeLenses.ts'
import { provideHover } from './parts/ProvideHover/ProvideHover.ts'
import { resolveCodeLens } from './parts/ResolveCodeLens/ResolveCodeLens.ts'

await activateExtensionApi()
registerHoverProvider({
  id: 'versionLens.npmHover',
  languageId: 'json',
  provideHover,
})

registerCommand({ execute: provideCodeLenses, id: 'versionLens.provideCodeLenses' })
registerCommand({ execute: resolveCodeLens, id: 'versionLens.resolveCodeLens' })
