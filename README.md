# Keyboard Note Playback

A minimal desktop-browser instrument that maps computer-keyboard keys to chromatic pitches from C4 through E5. It uses independent synthesized Web Audio voices to play notes simultaneously and a dark visual stage to identify every active pitch.

## Run

```sh
npm install
npm run dev
```

Open the local URL printed by Vite in a desktop browser. Hold one or more mapped keys to see and hear their notes together. The central display orders simultaneous pitches from low to high and uses ABC-style letter case instead of numeric octave suffixes: uppercase labels such as `C` and `C#` are octave 4, while lowercase labels such as `c` and `c#` are octave 5. Twelve stable colors identify pitch classes, so `C` and `c` share a color while letter case distinguishes the octave.

Releasing a key stops only its note and fades its label for 500 ms (half a second) while the other held notes continue. After the final label fades, the display returns to its idle prompt rather than retaining the last chord. If the browser window loses focus, all active notes stop and their labels clear. Letter keys work in either case.

Simultaneous playback depends on the keyboard and browser delivering every key event. Some keyboards cannot report certain combinations because of ghosting or limited key rollover; try a different combination or keyboard if a chord does not register.

 |   Key  |   Pitch  |   Key  |   Pitch  |
 |   ---  |   ---    |   ---  |   ---    |
 |   A    |   C4     |   K    |   C5     |
 |   W    |   C#4    |   O    |   C#5    |
 |   S    |   D4     |   L    |   D5     |
 |   E    |   D#4    |   P    |   D#5    |
 |   D    |   E4     |   ;    |   E5     |
 |   F    |   F4     |        |          |
 |   T    |   F#4    |        |          |
 |   G    |   G4     |        |          |
 |   Y    |   G#4    |        |          |
 |   H    |   A4     |        |          |
 |   U    |   A#4    |        |          |
 |   J    |   B4     |        |          |

## Verify

```sh
npm run typecheck
npm test -- --run
npm run build
```

The production site is generated in `dist/`. Vite uses relative asset URLs, so the same build works at a domain root, a repository subpath, or a custom domain.

## Deploy to GitHub Pages

The workflow in `.github/workflows/pages.yml` verifies and deploys the static site. It requires a GitHub repository with Actions and Pages administration access, but no application secrets; deployment uses the automatic `GITHUB_TOKEN`.

### Set up publishing

1. Create or select a GitHub repository. If the local checkout has no remote, add it and push `main`:

   ```sh
   git remote add origin https://github.com/<user>/<repository>.git
   git push -u origin main
   ```

2. In the repository, open **Settings → Pages → Build and deployment** and select **GitHub Actions** as the source. If a workflow ran before Pages was enabled, rerun it after changing this setting.
3. Every push to `main` now installs the locked dependencies, typechecks, runs all tests, builds the site, and publishes `dist/` only after every step succeeds. A failed step prevents artifact upload and deployment. Other branches and manual dispatches for non-`main` refs are not published.
4. To redeploy manually, open **Actions → Deploy GitHub Pages → Run workflow** and select `main`. The `github-pages` concurrency group cancels superseded deployments so an older revision does not replace a newer one.

For a project site, the public URL is `https://<user>.github.io/<repository>/`. The deployment job and the repository's Pages deployments also expose the final URL.

After deployment, open that URL and press `H`. The readiness check passes when the assets load without console errors, the instrument plays A4, and the display shows `A`.

### Roll back

Revert the deployment change and push the resulting revision so the same verified workflow publishes it:

```sh
git revert <deployment-commit>
git push origin main
```

Wait for the workflow to succeed, then repeat the readiness check at the same public URL. To take the site offline instead, disable GitHub Pages in repository settings; local production builds remain available in `dist/`.
