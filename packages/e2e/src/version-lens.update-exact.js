import { testUpdate } from '../version-lens-test.js'

export const name = 'version-lens.update-exact'

export const test = testUpdate({ declared: '1.0.0', replacement: '2.1.0' })
