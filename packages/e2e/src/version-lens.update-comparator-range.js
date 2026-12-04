import { testUpdate } from '../version-lens-test.js'

export const name = 'version-lens.update-comparator-range'

export const test = testUpdate({ declared: '>=1.0.0 <2.0.0', replacement: '2.1.0' })
