import { expect, jest, test } from '@jest/globals'
import { provideCodeLenses } from '../src/parts/ProvideCodeLenses/ProvideCodeLenses.ts'
import { resolveCodeLens } from '../src/parts/ResolveCodeLens/ResolveCodeLens.ts'
import { provideHover } from '../src/parts/ProvideHover/ProvideHover.ts'

test('registers the extension providers after activating the API', async () => {
  let activated = false
  const activate = jest.fn(async () => {
    await Promise.resolve()
    activated = true
  })
  const assertActivated = (): void => {
    expect(activated).toBe(true)
  }
  const registerCommand = jest.fn(assertActivated)
  const registerHoverProvider = jest.fn(assertActivated)
  // Intercept the extension host API before importing the entry point, which activates it at module scope.
  // eslint-disable-next-line jest/no-restricted-jest-methods
  jest.unstable_mockModule('@lvce-editor/api', () => ({ activate, registerCommand, registerHoverProvider }))

  await import('../src/main.ts')

  expect(activate).toHaveBeenCalledTimes(1)
  expect(registerHoverProvider).toHaveBeenCalledTimes(1)
  expect(registerHoverProvider.mock.calls).toEqual([[{ id: 'versionLens.npmHover', languageId: 'json', provideHover }]])
  expect(registerCommand.mock.calls).toEqual([
    [{ execute: provideCodeLenses, id: 'versionLens.provideCodeLenses' }],
    [{ execute: resolveCodeLens, id: 'versionLens.resolveCodeLens' }],
  ])
})
