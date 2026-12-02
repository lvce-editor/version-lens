# Version Lens for Lvce Editor

Hover a dependency name or version in `package.json` to see the declared version, the latest version on the public npm registry, and the package description.

Version Lens checks npm dependencies in `dependencies`, `devDependencies`, `optionalDependencies` and `peerDependencies`. It supports scoped packages and npm aliases. Its isolated extension worker can connect only to `https://registry.npmjs.org`, and sends the package name in each lookup.

Run `npm ci`, `npm run type-check`, `npm test` and `npm run build` to develop locally. For browser tests, run `npx playwright install chromium` and `npm run e2e`.

Enable **Extension Code Lens** in Settings (`editor.extensionCodeLens`) to show version hints above dependency lines. Select an update button to edit the version in the open document. The edit can be undone and is saved with the document.
