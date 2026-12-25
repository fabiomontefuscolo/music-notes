# Proposal

## Why

The instrument already builds into a static site, but there is no automated way to publish it for other users. A verified GitHub Pages deployment would make the instrument available over HTTPS without adding backend infrastructure.

## What Changes

- Make production asset URLs portable across root sites, repository subpaths, and custom domains.
- Add a GitHub Actions workflow that installs the locked dependencies, typechecks, tests, and builds every deployment candidate.
- Publish only the generated `dist/` site after successful checks on `main` or an explicit manual dispatch, with least-privilege permissions and superseded-deployment handling.
- Document the GitHub repository, publishing-source setup, deployment URL, and troubleshooting steps.
- Verify both locally served production assets and the live GitHub Pages instrument once repository access is available.
- Preserve all keyboard, audio, visual, and OpenSpec runtime behavior; add no application runtime dependencies.

## Capabilities

### New Capabilities

- `static-site-deployment`: Verified packaging, automated publication, and public availability of the static browser instrument.

### Modified Capabilities

None.

## Impact

- Set the production base path in `vite.config.ts` and verify generated asset URLs.
- Add `.github/workflows/pages.yml` for build, artifact upload, and GitHub Pages deployment.
- Add deployment-focused configuration tests without changing existing instrument tests.
- Update `README.md` with operator setup and deployment instructions.
- Require a GitHub repository with Actions and Pages administration access for the final live verification; no Git remote is currently configured locally.
- Use GitHub-hosted Actions and the repository's automatic `GITHUB_TOKEN`; no application secrets or backend services are needed.
