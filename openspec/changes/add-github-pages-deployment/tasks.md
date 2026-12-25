# Tasks

## 1. Portable Production Package

- [x] 1.1 Add a failing `src/deployment.test.ts` case that requires the exported Vite configuration to use a relative production base; verify `npm test -- --run src/deployment.test.ts` fails against the current configuration.
- [x] 1.2 Set the Vite base to `'./'`; verify the configuration test passes, `npm run build` succeeds, and every script and stylesheet URL in `dist/index.html` is relative rather than root-absolute.

## 2. GitHub Actions Deployment

- [x] 2.1 Extend `src/deployment.test.ts` with failing workflow-contract cases for `main` and manual triggers, no other-branch trigger, locked installation and all verification commands, `dist/` artifact upload, deployment's build dependency and environment, least-privilege permissions, and Pages concurrency; verify `npm test -- --run src/deployment.test.ts` fails because the workflow is absent.
- [x] 2.2 Create `.github/workflows/pages.yml` with Node 24, the official action versions from `design.md`, separate build and deploy jobs, and the required permissions and concurrency; verify `npm test -- --run src/deployment.test.ts` and `npm run typecheck` pass.
- [x] 2.3 Document repository and remote setup, the **GitHub Actions** Pages source, automatic and manual deployment, the project URL pattern, failed-check behavior, deployment-URL discovery, and rollback in `README.md`; verify the instructions reference the actual workflow and require no application secrets.

## 3. Deployment Verification

- [x] 3.1 Run `npm ci`, `npm run typecheck`, `npm test -- --run`, `npm run build`, `openspec validate add-github-pages-deployment --strict`, and `openspec validate --specs --strict`; verify every command succeeds without changing the lockfile.
- [x] 3.2 Serve the same production artifact at `/` and `/notes/` and exercise both in real Chromium; verify every asset loads, `H` plays A4 and displays `A`, no application backend is contacted, and no console errors occur.
- [x] 3.3 Once repository access is available, push `main`, enable the **GitHub Actions** Pages source, and run or observe the deployment; verify the workflow succeeds and the public HTTPS URL loads assets and plays A4 with the `A` label in Chromium, pausing to request repository access if needed.
