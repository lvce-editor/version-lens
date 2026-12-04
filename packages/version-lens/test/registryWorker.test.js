import { expect, jest, test } from '@jest/globals'
import { getLatestVersion } from '../src/npmRegistry.ts'

test('exposes the registry lookup over the worker message port', async () => {
  const create = jest.fn()
  jest.unstable_mockModule('@lvce-editor/rpc', () => ({ WebWorkerRpcClient: { create } }))

  await import('../src/registryWorker.ts')

  expect(create).toHaveBeenCalledWith({ commandMap: { 'VersionLens.getLatestVersion': getLatestVersion } })
})
