import type { Node } from 'jsonc-parser'

export const containsOffset = (node: Node, offset: number): boolean =>
  offset >= node.offset && offset < node.offset + node.length
