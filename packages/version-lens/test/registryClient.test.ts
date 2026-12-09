import { expect, jest, test } from '@jest/globals'

test('retries a failed launch and shares the worker across concurrent lookups', async () => {
  const latest = { description: 'A library', version: '2.0.0' }
  const invoke = jest
    .fn<(method: string, name: string) => Promise<unknown>>()
    .mockResolvedValueOnce(latest)
    .mockRejectedValueOnce(new Error('RPC failed'))
  const createRpc = jest
    .fn<(options: { id: string }) => Promise<unknown>>()
    .mockRejectedValueOnce(new Error('Worker launch failed'))
    .mockResolvedValueOnce({ invoke })
  // Intercept the extension host API before importing the registry client, which imports it at module scope.
  // eslint-disable-next-line jest/no-restricted-jest-methods
  jest.unstable_mockModule('@lvce-editor/api', () => ({ createRpc }))
  const { getLatestVersion } = await import('../src/parts/RegistryClient/RegistryClient.ts')

  await expect(getLatestVersion('first')).resolves.toBeUndefined()
  await expect(Promise.all([getLatestVersion('@sample/pkg'), getLatestVersion('missing')])).resolves.toEqual([
    latest,
    undefined,
  ])
  expect(createRpc.mock.calls).toEqual([
    [{ id: 'builtin.version-lens.registry-worker' }],
    [{ id: 'builtin.version-lens.registry-worker' }],
  ])
  expect(invoke.mock.calls).toEqual([
    ['VersionLens.getLatestVersion', '@sample/pkg'],
    ['VersionLens.getLatestVersion', 'missing'],
  ])
})
