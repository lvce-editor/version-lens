import { testUpdate } from '../version-lens-test.js'

export const name = 'version-lens.update-peer-dependency'

export const test = testUpdate({ section: 'peerDependencies', declared: '^1.0.0', replacement: '^2.1.0' })
