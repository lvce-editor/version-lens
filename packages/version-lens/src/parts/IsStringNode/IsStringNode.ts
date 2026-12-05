import type { Node } from 'jsonc-parser'
import type { StringNode } from '../StringNode/StringNode.ts'

export const isStringNode = (node: Node | undefined): node is StringNode =>
  node?.type === 'string' && typeof node.value === 'string'
