import { testReadOnly } from '../version-lens-test.js'

export const name = 'version-lens.ahead-of-latest'

export const test = testReadOnly({ declared: '3.0.0' })
