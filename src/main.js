import { activate as activateExtensionApi, registerCommand, registerHoverProvider } from '@lvce-editor/api'
import { provideCodeLenses, resolveCodeLens } from './codeLens.js'
import { provideHover } from './hover.js'

await activateExtensionApi()
registerHoverProvider({
  id: 'versionLens.npmHover',
  languageId: 'json',
  provideHover,
})

registerCommand({ id: 'versionLens.provideCodeLenses', execute: provideCodeLenses })
registerCommand({ id: 'versionLens.resolveCodeLens', execute: resolveCodeLens })
