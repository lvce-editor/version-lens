import { testReadOnly } from '../version-lens-test.js'

export const name = 'version-lens.alias-without-range'

export const test = testReadOnly({ name: 'alias-example', declared: 'npm:@sample/example', latest: '4.0.0' })
