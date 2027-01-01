---
name: obsidian-plugin
description: >
  Use when building, changing, testing, releasing or marketing an Obsidian community plugin:
  plugin architecture and lifecycle, Obsidian API and CodeMirror 6 (Live Preview) work, menus,
  modals, settings tabs, hover controls and other plugin UI, popout windows, Obsidian's lint rules and
  the community directory's automated review, unit and mutation testing, driving Obsidian for
  screenshot evidence, manifest/versions.json/release workflow with attested reproducible builds,
  README and user guide media, and the community directory listing (icon, descriptions, categories,
  and 1200x800 feature-slide images for the carousel). Uses repo-local facts from AGENTS.md and
  .agents/facts/*.md when present.
---

# Obsidian plugin

Lessons from shipping a real Obsidian community plugin from scaffold to a listed, attested,
"Satisfactory"-reviewed release. Use them as defaults; the target repository's own facts win.

## Project facts first

Read `AGENTS.md` and `.agents/facts/*.md` when present (architecture, testing, release, docs,
product). If the plugin has no facts about release, testing or the listing yet, propose them as you
learn them rather than keeping the knowledge in chat.

## Which reference to load

| Task | Read |
|---|---|
| New plugin, structure, Obsidian API, Live Preview, lifecycle, popouts, private API | `references/engineering.md` |
| Menus, dialogs, hover controls, settings, commands, notices, wording, theming | `references/ui-ux.md` |
| Unit tests, mutation check, Obsidian lint, manual checks, screenshots as evidence, driving Obsidian | `references/testing.md` |
| Versioning, manifest, release workflow, attestation, reproducible build, directory scan and scorecard | `references/publishing.md` |
| README, user guide, screenshots, listing text, icon, carousel slides | `references/listing-and-media.md` |

Ready-to-adapt files:

- `assets/slides-template.html`: five 1200x800 feature slides (headline left, real capture right).
- `scripts/render-slides.mjs`: renders the slides to PNG with headless Chromium and checks size and bytes.
- `scripts/obsidian-lint.mjs`: runs `eslint-plugin-obsidianmd` in a scratch folder, as the directory does.
- `scripts/check-version.mjs`: refuses a tag that disagrees with manifest, package and versions.json.
- `assets/release.yml`, `assets/ci.yml`: GitHub Actions for CI and attested tag releases.

Copy them into the plugin's `scripts/` or `.github/workflows/` and adjust names and paths; do not
run them from the skill folder against a project.

## Non-negotiables

1. **Notes stay plain markdown.** Whatever the plugin writes into a note must read sensibly with the
   plugin off, in Obsidian Publish and on GitHub. Prefer existing syntax (embeds, callouts,
   properties, alt-text parameters) over new syntax. Note syntax is a public interface: breaking it
   needs a major version.
2. **Pure logic apart from Obsidian.** Parsing, layout and note rewriting live in a folder with no
   `obsidian`, DOM or CodeMirror imports, with unit tests. Edits to a note go through pure helpers
   and land as one editor transaction (one undo step).
3. **Never move the user's mode.** No button or command switches a note to Source mode, Reading view
   or Live Preview unasked. If something only shows in another mode, document it.
4. **Run Obsidian's lint and design for the directory scan from day one.** The scan is stricter than
   the lint (see `references/publishing.md`). An API newer than `minAppVersion` is an Error that
   blocks installs, even behind a version check.
5. **Reproducible, attested releases.** No timestamps, absolute paths or random ids in `main.js`;
   pinned esbuild; tag equals the manifest version with no `v`.
6. **Screenshots are evidence.** Any visible change gets captures in light and dark, default theme,
   and the report says plainly what was not checked (mobile on a real device, other themes).

## Workflow for a change

1. Read the facts and the spec; ticket or plan per the project's rules.
2. Put new logic in the pure core first, with tests (`node --test` runs TypeScript directly on
   recent Node).
3. Wire it into Obsidian: register everything through the plugin so `onunload` cleans it up.
4. `npm test`, `npm run build` (typecheck plus bundle), the Obsidian lint script: `make check` and
   `make lint` where the project follows the `makefile` skill.
5. Build into the test vault, reload, check light and dark at desktop and narrow widths, in Reading
   view and Live Preview, and in a popout window if the feature touches the DOM.
6. Update the user guide, spec, changelog (`Unreleased`) and README in the same change as
   user-visible behaviour.
7. Before a release, run the mutation check on the core and the release checklist.

## Decisions to ask the user about

Ask, with options and a recommendation, rather than deciding alone: the plugin id (permanent once
released), `minAppVersion` bumps, desktop-only vs mobile, anything that changes note syntax, the
listing's descriptions, categories, icon and slide headlines, and dropping a feature to raise the
review score. Submitting to the directory and editing the listing are the user's own steps.
