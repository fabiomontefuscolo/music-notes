# Design

## Context

See `proposal.md` for motivation and `specs/static-site-deployment/spec.md` for the behavior contract.

Vite already emits a self-contained static site in ignored `dist/` output, and `package-lock.json` supports reproducible installation. The app has no router, backend API, runtime dependencies, or GitHub workflow. Vite currently uses its default absolute base. No Git remote is configured locally, so repository creation and Pages administration remain operator prerequisites.

## Goals / Non-Goals

**Goals:**

- Produce one artifact that works at root and repository-subpath URLs.
- Make successful verification a hard dependency of deployment.
- Use current official Pages actions with minimal permissions and deterministic concurrency.
- Keep operator rollout and live verification explicit.

**Non-Goals:**

- Do not add pull-request previews, custom-domain configuration, SPA rewrites, backend services, or application secrets.
- Do not commit generated `dist/` files or change instrument behavior.
- Do not introduce a YAML library or deployment runtime dependency solely for configuration tests.

## Decisions

### Use relative production asset URLs

Set Vite's `base` to `'./'`. The generated document will resolve assets relative to its own URL, allowing the same files to work at `/`, `/<repository>/`, or a custom domain. No route fallback is needed because the app has one document and no client-side routes.

Alternatives considered: hardcoding a repository-name base would break local root previews, custom domains, and repository renames. Keeping the default `/` base would produce incorrect asset URLs on a project Pages site.

### Separate build and deployment jobs

Create `.github/workflows/pages.yml` with triggers for pushes to `main` and manual `workflow_dispatch`.

The build job will use `actions/checkout@v7` and `actions/setup-node@v7` with Node 24, matching the verified local runtime and satisfying Vite's engine range. It will run `npm ci`, `npm run typecheck`, `npm test -- --run`, and `npm run build`, then configure Pages and upload only `dist/` with `actions/configure-pages@v5` and `actions/upload-pages-artifact@v4`.

The deployment job will declare `needs: build` and run only after the artifact exists. It will use the `github-pages` environment, publish the environment URL from `actions/deploy-pages@v4`, and expose that URL for operator verification.

Alternatives considered: a single job would make permissions broader than necessary. Deploying the repository source or using branch-based Pages would bypass the required build and test checks.

### Constrain permissions and concurrency

Set top-level `permissions: contents: read`, leaving build without Pages or identity-token access. Add only `pages: write` and `id-token: write` to the deployment job, retaining `contents: read`.

Use the `github-pages` concurrency group with `cancel-in-progress: true`, so a newer authorized revision supersedes older work rather than an older deployment finishing last. Use the automatic `GITHUB_TOKEN`; no repository secrets are required.

### Test public configuration and generated output

Add focused deployment tests that inspect the exported Vite configuration and workflow text for triggers, verification commands, job dependency, artifact path, permissions, and concurrency. This protects the public deployment contract without adding a YAML parser.

Keep generated-file checks outside the unit suite because CI builds `dist/` only after tests. After the build, inspect the document's relative asset references and serve the same output at both `/` and `/notes/` for real Chromium smoke checks. Verify the live Pages URL separately once a remote exists.

## Risks / Trade-offs

- [Repository-subpath assets return 404] → Use relative base URLs and test the same build at root and `/notes/` in Chromium.
- [A failed check still reaches deployment] → Make deployment explicitly depend on the completed build job and test that relationship.
- [An older revision finishes after a newer one] → Use the Pages concurrency group with cancellation and verify its configuration.
- [Workflow text tests are formatting-sensitive] → Assert required semantic commands and declarations, then rely on the real Actions run for end-to-end validation.
- [Action major tags later change] → Use official documented major versions and review updates during routine dependency maintenance; immutable SHA pinning remains an optional hardening step.
- [No remote or Pages permission blocks live verification] → Document the operator prerequisite and pause only the live check until the repository URL and access are available.

## Migration Plan

1. Add and verify the portable build and deployment workflow without changing application runtime code.
2. Create or select a GitHub repository, add it as the local remote, and push `main`.
3. In repository settings, select **GitHub Actions** as the Pages publishing source; rerun the workflow manually if the first deployment was blocked before enablement.
4. Read the deployed URL from the Pages deployment and verify playback and asset loading in a real browser.
5. Roll back by reverting the deployment commit and pushing `main`, or disable Pages while retaining the static build for local use.
