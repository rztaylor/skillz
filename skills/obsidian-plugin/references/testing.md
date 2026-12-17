# Testing an Obsidian plugin

## Layers

| Layer | Tool | Covers |
|---|---|---|
| Pure core | `node --test` on `test/*.test.ts` | Parsing, note rewriting, layout maths, settings sanitising |
| Test strength | Mutation check (on demand) | Whether the unit tests notice small breakages |
| Obsidian rules | `scripts/obsidian-lint.mjs` (in CI and on release) | What the directory's lint scan checks |
| Typecheck + bundle | `npm run build` | Types against `obsidian.d.ts` |
| Real app | A test vault driven by hand or by computer use | Reading view, Live Preview, dialogs, menus, drag, lightbox, popouts |

Default validation for every change: `npm test`, `npm run build`, the lint script.

## Unit tests

- Only `src/core/` is unit tested; no Obsidian or DOM mocks. If logic is hard to test, move it into
  core rather than mocking Obsidian.
- Note rewriting tests take markdown in and assert markdown out, including that the output still
  reads as plain markdown without the plugin.
- Cover the awkward inputs: CRLF, code blocks containing the syntax, callouts and lists containing
  embeds, links around embeds, inline text beside embeds, sizes (`|300`), encoded names.

## Mutation check

A small script that copies `src/` and `test/` to a temp folder, makes one small change at a time to
each core line (flip a comparison, `&&`/`||`, `true`/`false`, `??` to `||`, `min`/`max`, drop
`.trim()`, `return x` to `return undefined`, `±1`), and runs only the test files that import that
file. Lessons:

- Run all of a mutant's tests in one `node --test --test-isolation=none` process: about 12x faster
  than a process per test file, same results.
- One worker per core, each with its own temp copy and `node_modules` symlinked.
- Guard against mutants that loop forever: each run in its own process group, a per-run wall-clock
  kill, a CPU-time `ulimit -t` so orphans die on their own, a whole-run timeout, and cleanup on
  SIGINT/SIGTERM/SIGHUP. Never write to the working tree.
- An allowlist of equivalent mutants keyed by file, operator and the line's text (not line number),
  with a reason, and report stale entries.
- Name core files no test imports. Run on the touched files before review, the whole core before a
  release. Around 85-90% caught was a realistic bar.

## Obsidian lint

`eslint-plugin-obsidianmd` is what the directory's scan runs, but typescript-eslint may not support
the project's TypeScript. `scripts/obsidian-lint.mjs` (in this skill) copies `src/`, `tsconfig.json`,
`manifest.json` and `LICENSE` to a scratch folder, installs eslint 9, typescript-eslint 8, a
supported TypeScript, the plugin and `obsidian`, and lints with the recommended config. Errors fail;
warnings are reported. It is not a stand-in for the scan, which is stricter (`publishing.md`).

## The test vault

- `test-vault/` in the repo: `Demo/` notes polished for screenshots, `Tests/` notes covering every
  awkward case one per note. Real photos of mixed shapes (landscape, portrait, square, panorama),
  stripped of EXIF/GPS (`exiftool -all= -overwrite_original`, or re-encode).
- The build output (`main.js`, `manifest.json`, `styles.css`) symlinked into
  `test-vault/.obsidian/plugins/<id>/`, the plugin listed in `community-plugins.json`.
- Gitignore the vault's `workspace*.json`, the plugin's `data.json` and debug notes.
- Registering the vault in Obsidian, trusting the author, and installing a hot-reload plugin are the
  user's decisions.

## Driving Obsidian for screenshots (macOS, computer use)

- Open a note without stealing focus: `open -g "obsidian://open?vault=test-vault&file=Tests%2FName"`;
  jump to a heading by appending `%23Heading`. Never type into the quick switcher under background
  control: the text can land in the open note.
- Reload after a build: Cmd+P "Reload app without saving" in the test vault's window. Toggling the
  plugin off and on also works; View > Force Reload may not pick up a new `main.js`.
- The user may have another vault open: background menu actions go to whichever Obsidian window is
  frontmost. Click into the test vault window first.
- Change plugin settings by backing up and editing `data.json`; with `onExternalSettingsChange` it
  applies within seconds. Restore it afterwards.
- Light/dark: Cmd+P "light mode" / "dark mode". Settings opens as a separate window that a
  screenshot of the main window won't show, and Cmd+P goes to it while it's open.
- Narrow widths: hide the left sidebar and drag the right edge inward (outward drags over the
  desktop are refused); Window > Move & Resize > Left gives a known size.
- Sharp captures on a 1x display: zoom Obsidian in (Cmd+= is 1.2x per step, Cmd+0 resets) in a
  correspondingly larger window.
- Drags need slow moves: mouse down, small moves with ~0.2 s waits. Hover bars and mid-drag states
  can only be captured under full-screen control with the button held.
- Interacting with controls writes to demo notes. Check `git status test-vault` afterwards and
  `git checkout` anything changed; also reset zoom, theme and sidebars.
- `screencapture` from a shell may be refused without Screen Recording permission; computer-use
  zoom with save-to-disk works.

## Evidence and reporting

- For each visible change: before/after captures, light and dark, default theme, at the widths that
  matter, Reading view and Live Preview as relevant.
- Say exactly what was not checked. Typical gaps: Obsidian mobile (the iOS app does not run in the
  Simulator; narrow desktop windows and mobile emulation are not a phone), community themes, other
  plugins that touch the same elements.
- Not covered by automation and checked by hand before every release: Live Preview integration,
  dialogs, lightbox, drag, popouts, print to PDF.
