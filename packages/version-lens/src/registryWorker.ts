import { WebWorkerRpcClient } from '@lvce-editor/rpc'
import { getLatestVersion } from './parts/GetLatestVersion/GetLatestVersion.ts'

await WebWorkerRpcClient.create({
  commandMap: { 'VersionLens.getLatestVersion': getLatestVersion },
})
