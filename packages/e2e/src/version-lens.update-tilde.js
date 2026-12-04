import { testUpdate } from '../version-lens-test.js'

export const name = 'version-lens.update-tilde'

export const test = testUpdate({ declared: '~1.9.0', replacement: '~2.1.0' })
