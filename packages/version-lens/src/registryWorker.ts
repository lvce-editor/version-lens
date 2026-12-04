import { WebWorkerRpcClient } from '@lvce-editor/rpc'
import { getLatestVersion } from './npmRegistry.ts'

await WebWorkerRpcClient.create({
  commandMap: { 'VersionLens.getLatestVersion': getLatestVersion },
})
