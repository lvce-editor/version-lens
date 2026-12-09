import type { Rpc } from '@lvce-editor/rpc'
import { createRpc } from '@lvce-editor/api'
import type { LatestVersion } from '../LatestVersion/LatestVersion.ts'

const state: { rpcPromise?: Promise<Rpc> } = {}

const launchRegistryWorker = async (): Promise<Rpc> => {
  try {
    return await createRpc({ id: 'builtin.version-lens.registry-worker' })
  } catch (error) {
    state.rpcPromise = undefined
    throw error
  }
}

export const getLatestVersion = async (name: string): Promise<LatestVersion | undefined> => {
  try {
    state.rpcPromise ??= launchRegistryWorker()
    const rpc = await state.rpcPromise
    return await rpc.invoke('VersionLens.getLatestVersion', name)
  } catch {
    return undefined
  }
}
