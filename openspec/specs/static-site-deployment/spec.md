# static-site-deployment Specification

## Purpose

Publishes the browser instrument as a verified static site without requiring backend infrastructure. It gives operators a repeatable deployment path and gives users the same working instrument over public HTTPS.

## Requirements

### Requirement: Production assets work at any static base path
The production package SHALL resolve its document, scripts, styles, and other static assets when hosted at a domain root or a repository subpath without server rewrites.

#### Scenario: The site is hosted at a repository subpath
- **WHEN** the production package is served at a URL such as `https://example.github.io/notes/`
- **THEN** the document and every referenced production asset load successfully beneath that subpath

#### Scenario: The same package is hosted at a domain root
- **WHEN** the production package is served at the root of a domain or custom domain
- **THEN** the instrument loads without requiring a differently built artifact

### Requirement: Deployment candidates pass all verification
Every deployment candidate SHALL complete locked dependency installation, typechecking, the full test suite, and the production build before publication.

#### Scenario: Verification succeeds
- **WHEN** every required verification step succeeds for a deployment candidate
- **THEN** the workflow creates the production artifact for publication

#### Scenario: Verification fails
- **WHEN** dependency installation, typechecking, any test, or the production build fails
- **THEN** the workflow does not upload or deploy a production artifact

### Requirement: Only authorized revisions are published
Only successfully verified revisions from the `main` branch or an explicit operator dispatch SHALL be published through the deployment workflow.

#### Scenario: A main-branch revision is accepted
- **WHEN** a revision is pushed to `main` and all verification succeeds
- **THEN** the generated production artifact is deployed to GitHub Pages

#### Scenario: Another branch is pushed
- **WHEN** a revision is pushed to a branch other than `main`
- **THEN** the deployment workflow does not publish that revision

#### Scenario: An operator requests deployment manually
- **WHEN** an operator explicitly dispatches the deployment workflow for `main`
- **THEN** that revision undergoes the same verification and deployment path as a push

### Requirement: Deployments use least privilege and stay current
Build jobs SHALL have only repository-content read access, deployment jobs SHALL have only the additional Pages and identity-token permissions they require, and superseded deployments SHALL NOT replace a newer published revision.

#### Scenario: The build job runs
- **WHEN** the build job installs, verifies, and packages the site
- **THEN** it has repository-content read access and no Pages write or identity-token permissions

#### Scenario: Rapid revisions reach deployment
- **WHEN** a newer authorized revision supersedes an in-progress or queued deployment
- **THEN** deployment proceeds for the newer revision without the older revision becoming the final published site

### Requirement: The public site preserves the instrument
The deployed instrument SHALL work over HTTPS using only static browser resources and SHALL preserve its keyboard, audio, and visual behavior.

#### Scenario: A player opens the deployed instrument
- **WHEN** a player opens the public GitHub Pages URL and presses `H`
- **THEN** the page and its assets load without errors and the instrument plays A4 while displaying `A`

#### Scenario: The deployed site is inspected for backend dependencies
- **WHEN** the player uses the instrument after the static resources have loaded
- **THEN** no application API or backend service is required for playback or display
