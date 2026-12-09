import type { Node } from 'jsonc-parser'

export type StringNode = Node & { readonly type: 'string'; readonly value: string }
