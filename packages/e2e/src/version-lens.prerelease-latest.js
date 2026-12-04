import { testReadOnly } from '../version-lens-test.js'

export const name = 'version-lens.prerelease-latest'

export const test = testReadOnly({ name: 'lens-preview', declared: '^1.0.0', latest: '3.0.0-beta.1' })
