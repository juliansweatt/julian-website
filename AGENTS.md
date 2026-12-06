# Repository Guidelines

## Project structure

The Angular app lives in `src/app/`. Both `/home` and `/connect` render the Connect component. Résumé components and services live under `src/app/resume/`. Keep templates and component styles alongside their TypeScript files. Shared styles live in `src/styles.scss`, and `src/assets/` holds images, logos, and résumé source data.

## Local development and build

Use the Node.js 24 patch in `.nvmrc` to match GitHub Actions. Run these commands from the repository root.

- `npm ci` installs the dependencies pinned in `package-lock.json` in each checkout. `.npmrc` enforces the supported Node version; do not share `node_modules` across checkouts.
- `npm start` serves the app at `http://localhost:4200`.
- `npm run build` creates the production site in `dist/Julian/`.
- `npm run lint` checks TypeScript and Angular conventions with ESLint and Angular ESLint.
- `npm run check` runs lint, unit tests, browser tests, and the production build, matching CI.

## Coding style and naming

Use two-space indentation, single quotes, and semicolons in TypeScript. Use PascalCase for classes and kebab-case for filenames, such as `ThemeControlService` in `theme-control.service.ts`. Give new components an `app-` prefixed kebab-case selector.

## Testing

Place Vitest unit tests in `*.spec.ts` files beside the code they exercise. Run them once using `npm test -- --watch=false`. Both Firebase workflows run the unit and end-to-end suites before deployment.

Put browser scenarios in `e2e/src/*.e2e-spec.ts`. Install Google Chrome and run `npm run e2e` to exercise the desktop and mobile layouts with Playwright. The suite starts its own server on port 4317 and refuses to reuse another server. Set `E2E_PORT` to an unused port for concurrent suites, or explicitly set `E2E_BASE_URL` to test a running site. The repository specifies no minimum coverage percentage.

## Git workflow

Do all work on a topic branch and merge it through a GitHub pull request. Never commit directly to the default branch. This repository currently uses `master` as its main branch.

Name branches `<prefix>/<short-description>` according to the kind of work.

- `feature/` for new functionality, such as `feature/license-page`.
- `bug/` for bug fixes, such as `bug/ios-26-versions`.
- `chore/` for maintenance, tooling, and other non-functional changes, such as `chore/git-workflow`.
- `imp/` for incremental improvements to existing features, such as `imp/12-hour-timestamps`.
- `test/` for CI and test infrastructure, such as `test/xcode-cloud`.
- Reserve `Codex/` for branches automatically named by Codex’s GitHub integration. Use a work-specific prefix whenever possible.

PR branches may contain multiple commits, including revision and Tart checkpoint commits. Push revisions as additional commits; do not rewrite history or force-push merely to tidy the branch. There is no need to squash commits before opening or updating a PR; PRs are squash-merged into `master`.

## Commits, pull requests, and publishing

Use short, descriptive commit subjects like the repository’s “Update Angular.” Open PRs from a branch in this repository to receive a Firebase preview.

1. Before opening a PR, confirm the production build and both test suites pass.
2. In Safari and Chrome, compare affected routes against `master` at matching desktop and mobile widths. Exercise changed interactions and confirm only the intended differences appear.
3. Describe the change and verification results in the PR. Once GitHub Actions posts the Firebase preview link, repeat the browser checks on the latest PR commit and record the results. See [PR #40](https://github.com/juliansweatt/julian-website/pull/40).
4. Merging into `master` automatically publishes the site to [juliansweatt.com](https://juliansweatt.com) through Firebase Hosting.
