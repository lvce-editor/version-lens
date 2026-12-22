import { expect, jest, test } from '@jest/globals'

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
  jest.unstable_mockModule('@lvce-editor/api', () => ({
    activate,
    createRpc: jest.fn(),
    registerCommand,
    registerHoverProvider,
  }))

  const { provideCodeLenses } = await import('../src/parts/ProvideCodeLenses/ProvideCodeLenses.ts')
  const { provideHover } = await import('../src/parts/ProvideHover/ProvideHover.ts')
  const { resolveCodeLens } = await import('../src/parts/ResolveCodeLens/ResolveCodeLens.ts')
  await import('../src/main.ts')

  expect(activate).toHaveBeenCalledTimes(1)
  expect(registerHoverProvider).toHaveBeenCalledTimes(1)
  expect(registerHoverProvider.mock.calls).toStrictEqual([[{ id: 'versionLens.npmHover', languageId: 'json', provideHover }]])
  expect(registerCommand.mock.calls).toStrictEqual([
    [{ execute: provideCodeLenses, id: 'versionLens.provideCodeLenses' }],
    [{ execute: resolveCodeLens, id: 'versionLens.resolveCodeLens' }],
  ])
})
