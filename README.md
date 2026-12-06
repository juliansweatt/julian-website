# Julian Sweatt's Résumé
This is the source code for https://juliansweatt.com

# About
The main pages of this website are based on my [resume builder](https://github.com/juliansweatt/resume-website) and [media hub](https://github.com/juliansweatt/media-hub) projects.

# Development

Use Node.js 24 (the patch used by CI is in `.nvmrc`). Run `npm ci` and `npm start` to serve the site at http://localhost:4200.

# Verification and build

Run `npm run lint`, `npm test -- --watch=false`, and `npm run e2e`. The Playwright suite uses an installed Google Chrome and starts the development server automatically. Set `E2E_BASE_URL` to test a running site or a Firebase preview.

Run `npm run build` to create the production site in `dist/Julian/` for Firebase Hosting.
