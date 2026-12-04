import { wasBlockedByConnectSrc } from './was-blocked-by-connect-src.js'

const registryBlocked = await wasBlockedByConnectSrc('https://registry.npmjs.org/lens-policy-probe/latest')
const assetBlocked = await wasBlockedByConnectSrc(new URL('policy-probe.txt', location.href))
if (!registryBlocked || !assetBlocked) {
  throw new Error('Expected the Version Lens extension worker to block all connections')
}

await import('../version-lens/src/main.ts')
