import { expect, jest, test } from '@jest/globals'

test('retries a failed launch and shares the worker across concurrent lookups', async () => {
  const latest = { version: '2.0.0', description: 'A library' }
  const invoke = jest.fn().mockResolvedValueOnce(latest).mockRejectedValueOnce(new Error('RPC failed'))
  const createRpc = jest.fn().mockRejectedValueOnce(new Error('Worker launch failed')).mockResolvedValueOnce({ invoke })
  jest.unstable_mockModule('@lvce-editor/api', () => ({ createRpc }))
  const { getLatestVersion } = await import('../src/registryClient.ts')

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
