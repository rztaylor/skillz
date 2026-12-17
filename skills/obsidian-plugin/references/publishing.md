# Releasing and the community directory

## Versioning

- Semver. The git tag equals `manifest.json` `version` exactly, with no `v` prefix (Obsidian
  requires it). Patch for fixes and dependency updates, minor for features, major for anything that
  breaks note syntax.
- A first public release can be `1.0.0` when the syntax is settled; `0.x` reads as an experiment.
- Desktop only (`isDesktopOnly: true`) until the plugin has been checked on a real phone. Turning
  mobile on is a minor release; don't promise its version number.
- `minAppVersion`: raise it only on purpose. The directory's scan reports any API newer than
  `minAppVersion` as an **Error**, even behind a runtime version check, and local lint does not
  catch it. Older installs keep the last version whose `versions.json` line they satisfy.

## Release steps

1. `npm version X.Y.Z --no-git-tag-version` (package.json and both fields in package-lock.json).
2. Set `version` in `manifest.json`; add `"X.Y.Z": "<minAppVersion>"` to `versions.json`.
3. Rename `## [Unreleased]` in `CHANGELOG.md` (Keep a Changelog) to `## [X.Y.Z] - YYYY-MM-DD`.
   Lead with what users will notice, in their words; group small fixes into one line.
4. `npm test`, `npm run build`, the lint script, and the manual checks.
5. Merge, then tag `main` and push the tag. The release workflow does the rest.
6. Afterwards: download the release files, `gh attestation verify <file> --repo owner/repo` each,
   and compare the release's `main.js` SHA-256 with a local `npm ci && npm run build` of the tag.
7. Rollback: delete the release and tag, fix, and release a new patch version.

## Release workflow (`assets/release.yml`)

Triggered by a pushed tag: checks the tag against manifest, package and versions.json
(`scripts/check-version.mjs`), extracts the changelog section as release notes (fails if missing),
`npm ci`, tests, build, lint, attests `main.js`, `manifest.json`, `styles.css` with
`actions/attest`, and creates the release with those three files. Permissions: `contents: write`,
`id-token: write`, `attestations: write`; no secrets beyond `GITHUB_TOKEN`. CI (`assets/ci.yml`)
runs install, test, build and lint on pull requests.

## Reproducible build

The directory rebuilds `main.js` from source and compares it byte for byte. Keep: no sourcemap in
production, no build dates or git hashes in the bundle, no absolute paths, esbuild pinned in the
lockfile. Verify once on two machines (macOS and Linux CI produce the same hash).

## The community directory (community.obsidian.md, since May 2026)

- Submission is a web form, not a pull request to `obsidian-releases`: sign in with an Obsidian
  account, connect GitHub, Plugins > New plugin, repository URL, agree to the developer policies.
  These are the user's steps.
- The directory reads `manifest.json` from the head of the default branch, so merge the description
  and `isDesktopOnly` before submitting. It installs from the GitHub release whose tag equals the
  manifest version.
- "Edit listing" sets the icon, short and long description, categories, payment type and
  screenshots. None of it lives in the repo: keep the approved text in a doc in the repo.
- Each release is scanned. An Error makes the plugin uninstallable until a new release fixes it.
- "Review branch" previews the scan on a branch (lists warnings, no overall level). Use it to test
  risky API use before release.

### Scorecard

- **Health**: README, licence, `CONTRIBUTING.md`, description present; recent commits and releases;
  response to issues; installs.
- **Review**: the automated scan (manifest, release files, source, reproducible build, artifact
  attestation, network use, obfuscation, vulnerable dependencies) plus disclosures (clipboard,
  Electron use, network).
- Levels: Risks < Caution < Satisfactory < Passed. Observed across ~50 plugins: Satisfactory up to
  about 27 warnings, Caution from about 31. "Other" and "Disclosures" did not seem to count. The
  level only shows after a release.
- The scan is stricter than `eslint-plugin-obsidianmd`: it flagged `el.style.x = ""` and every
  `document.createElement`, which lint passes. Typical remaining warnings: `:has()`, multi-column
  CSS, `!important`, deprecated `instanceOf`.
- Other plugins' scorecards can be compared by fetching `/plugins/<id>` on the directory site.

## Guideline checklist before submitting

- No `innerHTML`/`outerHTML`, no global `app`, no `console.log`, no default hotkeys, sentence-case
  UI text, everything cleaned up on unload, no files written into the vault unasked.
- `LICENSE`, `CONTRIBUTING.md` (keep its commands in step with `package.json`), `README.md`.
- Name and id free in the directory; id final.
- Release attested, build reproducible, lint clean of errors.
