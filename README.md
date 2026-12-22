# Julian Sweatt's Résumé
This is the source code for https://juliansweatt.com

# About
The main pages of this website are based on my [resume builder](https://github.com/juliansweatt/resume-website) and [media hub](https://github.com/juliansweatt/media-hub) projects.

# Development

Use the Node.js version in `.nvmrc`, which CI also uses. With nvm installed:

```sh
nvm install
nvm use
npm ci
npm start
```

The site runs at http://localhost:4200. Each checkout needs its own `npm ci`; do not link another checkout’s `node_modules`. npm rejects unsupported Node versions through `.npmrc`. Dependencies are pinned in `package-lock.json`.

# Verification and build

Run `npm run check` for lint, unit tests, browser tests, and the production build. Install Google Chrome before running browser tests.

Playwright starts a dedicated server on port 4317 and refuses to reuse an existing server, preventing tests against another checkout. Set `E2E_PORT` to another unused port when running suites concurrently. Set `E2E_BASE_URL` explicitly to test a running site or a Firebase preview.

Run `npm run build` to create the production site in `dist/Julian/` for Firebase Hosting.
