# Contributing

Use the Node.js version in .nvmrc. Install the locked dependencies with npm ci.

For development and integration tests, set APIKEY and REFERRER in your environment
or in a local .env file. Use a
[Maps JavaScript API key](https://yandex.ru/dev/jsapi30/doc/ru/quickstart#get-api-key)
that allows requests from the configured referrer. The build also needs APIKEY
because the locked ymaps3-cli version checks it when loading the webpack config.

- Run npm start to open the local examples.
- Run npm run lint to check formatting and code style.
- Run npm run build to build the Yandex JS API, UMD, and ESM bundles.
- Run npm test to check hint behavior against the live Maps API.
- Run npm pack --dry-run to inspect the npm package contents.

## GitHub Actions

The tests workflow runs for pull requests to main and pushes to main. It uses
the APIKEY secret for the build and APIKEY and REFERRER for integration tests.
GitHub Actions withholds these secrets from fork pull requests.

Maintainers release from an up-to-date, clean main with npm run bump. It creates
a patch version commit and pushes main and the new version tag atomically.
The release workflow verifies that the tag matches package.json and points to
a commit on main. It publishes via npm Trusted Publishing using latest for
stable versions and next for prereleases.
