# Version Lens for Lvce Editor

Hover a dependency name or version in `package.json` to see the declared version, the latest version on the public npm registry, and the package description.

Version Lens checks npm dependencies in `dependencies`, `devDependencies`, `optionalDependencies` and `peerDependencies`. It supports scoped packages and npm aliases. The isolated extension worker has no network access. It sends package names over RPC to a separate worker that fetches version information from `https://registry.npmjs.org`.

Enable **Extension Code Lens** in Settings (`editor.extensionCodeLens`) to show version hints above dependency lines. Select an update button to edit the version in the open document. The edit can be undone and is saved with the document.

The extension and its registry worker stop 30 seconds after the last `package.json` was closed, and start again when one is opened. Change the delay with `extensions.autoDisposeDelay` (in milliseconds).

## Development

- `packages/version-lens` contains the extension manifest, source, and unit tests.
- `packages/build` bundles the extension and prepares the release archive.
- `packages/e2e` contains the browser tests and their extension fixture.

Run `npm ci`, `npm run type-check`, `npm test`, and `npm run build` from the repository root. To run the browser tests, install Chromium with
`npm exec --workspace=packages/e2e -- playwright install chromium`, then run `npm run e2e`.
Run `npm run package` to create `.tmp/version-lens.tar.br`.
