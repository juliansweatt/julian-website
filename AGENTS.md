# Repository Guidelines

## Project structure

The Angular app lives in `src/app/`. Both `/home` and `/connect` render the Connect component. Résumé components and services live under `src/app/resume/`. Keep templates and component styles alongside their TypeScript files. Shared styles live in `src/styles.scss`, and `src/assets/` holds images, logos, and résumé source data.

## Local development and build

Use Node.js 24 to match GitHub Actions. Run these commands from the repository root.

- `npm ci` installs the dependencies pinned in `package-lock.json`.
- `export NODE_OPTIONS=--openssl-legacy-provider` enables hashing support for Webpack 4. Set it in the shell used for development, builds, and tests.
- `npm start` serves the app at `http://localhost:4200`.
- `npm run build` creates the production site in `dist/Julian/`.
- `npm run lint` checks TypeScript and Angular conventions with TSLint and Codelyzer.

## Coding style and naming

Use two-space indentation, single quotes, and semicolons in TypeScript. Use PascalCase for classes and kebab-case for filenames, such as `ThemeControlService` in `theme-control.service.ts`. Give new components an `app-` prefixed kebab-case selector.

## Testing

Place Jasmine unit tests in `*.spec.ts` files beside the code they exercise. Run them once with Karma using `npm test -- --watch=false --browsers=ChromeHeadless`. Both Firebase workflows run the unit and end-to-end suites before deployment.

Put browser scenarios in `e2e/src/*.e2e-spec.ts`. Install Chrome and a matching ChromeDriver on your PATH (or set `CHROMEDRIVER` to its absolute path). Run `npm run e2e` to exercise the site with Protractor in headless Chrome. The repository specifies no minimum coverage percentage.

## Commits, pull requests, and publishing

Use short, descriptive commit subjects like the repository’s “Update Angular.” Open PRs from a branch in this repository to receive a Firebase preview.

1. Before opening a PR, confirm the production build and both test suites pass.
2. In Safari and Chrome, compare affected routes against `master` at matching desktop and mobile widths. Exercise changed interactions and confirm only the intended differences appear.
3. Describe the change and verification results in the PR. Once GitHub Actions posts the Firebase preview link, repeat the browser checks on the latest PR commit and record the results. See [PR #40](https://github.com/juliansweatt/julian-website/pull/40).
4. Merging into `master` automatically publishes the site to [juliansweatt.com](https://juliansweatt.com) through Firebase Hosting.
