# Engineering an Obsidian plugin

## Scaffold

- `manifest.json`: `id` (lowercase letters and hyphens, must not contain "obsidian" or end in
  "plugin"; permanent: a new id after release makes Obsidian treat it as a new plugin and existing
  users stop getting updates, so choose a readable full name before 1.0, not an abbreviation),
  `name`, `version`, `minAppVersion`, `description` (one sentence, ends with a full stop, at most 250
  characters, does not start with "This plugin"), `author`, `isDesktopOnly`.
- Check the name and id are free in the community directory before the first release.
- `versions.json`: plugin version → minimum Obsidian version. One line per *released* version only;
  Obsidian may offer any listed version, and a line with no GitHub release points at nothing.
- esbuild to `main.js` (gitignored), `format: "cjs"`, `target: "es2020"`, externals `obsidian`,
  `electron`, `@codemirror/*`, `@lezer/*` and Node builtins. Inline sourcemap in dev only;
  production has no sourcemap, banner dates or absolute paths, so the build is byte-reproducible.
  Pin esbuild through `package-lock.json`.
- `npm run build` = `tsc --noEmit && node esbuild.config.mjs production`. Tests with
  `node --test "test/**/*.test.ts"` (recent Node strips types natively; keep core files free of
  TypeScript-only runtime syntax such as enums and parameter properties if you rely on that).
- CSS: one `styles.css`; every class and custom property carries the plugin's prefix
  (`myplugin-gallery`, `--myplugin-gap`), as do data attributes. Use Obsidian's CSS variables
  (`--background-primary`, `--text-muted`, `--interactive-accent`, `--radius-m`, `--font-interface`)
  so themes and light/dark work for free. Fixed colours only where the content demands it (text over
  a photo).

## Folder layout that worked

- `src/core/`: pure logic (parse a note, rewrite it, layout maths, settings sanitising). No
  `obsidian`, DOM or CodeMirror imports. All unit tests point here.
- One folder per feature surface (`gallery/`, `livePreview/`, `lightbox/`, `ui/`).
- `src/obsidian.ts`: the only place that touches Obsidian beyond its public API.
- `src/main.ts`: wiring only.
- Optional but useful for agents: a short `BOUNDARY.md` per folder saying what it owns, what it does
  not, and which way dependencies point.

## Lifecycle and cleanup

- Everything goes through the plugin so `onunload` undoes it: `registerEvent`,
  `registerDomEvent`, `registerInterval`, `registerEditorExtension`,
  `registerMarkdownPostProcessor`, `addCommand`, `addSettingTab`, and `this.register(() => …)` for
  anything else (observers, globals you configured, per-window listeners).
- Workspace work waits for `this.app.workspace.onLayoutReady`.
- Post-processed elements that own listeners or observers get a `MarkdownRenderChild` added to the
  context (`ctx.addChild`), whose `onunload` cleans up when the section is re-rendered.
- Implement `onExternalSettingsChange()` to reload `data.json` when it changes on disk (sync, or a
  test editing it): settings then apply live, which also makes screenshot testing easy.
- Sanitise loaded settings field by field against defaults; never trust `loadData()`. Keep a
  `settingsVersion` for the rare one-time migration where saved settings cannot tell a choice from
  an old default.
- With a small install base, prefer a clean rename or removal of a setting (said in the changelog)
  over migration shims. Note syntax is the exception: it stays compatible.

## DOM rules (lint and directory scan)

- Build elements with `createDiv`, `createEl`, `createSpan`, `el.empty()`; never `innerHTML` or
  `outerHTML`. The scan flags `document.createElement` even where lint passes; use `createEl`.
- Style through classes and `toggleClass`. For dynamic values set CSS custom properties with
  `el.setCssProps({ "--myplugin-x": "40%" })`. The scan flags direct `el.style.x = …`, including
  clearing with `style.x = ""`; remove a property with `setCssProps({ "--x": "" })` or a class.
- Icons: `setIcon(el, "lucide-name")`; draw custom icons once with `addIcon` (24x24 Lucide-style
  strokes using `currentColor`).
- UI text in sentence case. No default hotkeys on commands. No `console.log` left in. No global
  `app`: use `this.app`.
- `!important`, `:has()` and very broad selectors cost review warnings; keep them few and deliberate.

## Popout windows

Obsidian can move a tab into its own window, with its own `document` and `window`.

- Never use the globals `document` and `window` for UI tied to a note. Use `el.doc` / `el.win`
  (Obsidian adds them to every node), or `activeDocument` / `activeWindow` for something not yet
  attached to an element.
- Document-level listeners (keyboard, pointer during a drag) must go on that element's document.
  For listeners every window needs, attach on `workspace.on("window-open", (_w, win) => …)` and
  detach on `"window-close"`.
- Cross-window `instanceof HTMLElement` fails; Obsidian's `instanceOf` works but is now deprecated
  (a lint warning). Prefer duck-typing (`node.nodeType === 1`) where you can.
- Test every overlay (modal, menu, lightbox, drag) in a popout: Cmd+P "Move current tab to new window".

## Private API

- Keep every lookup beyond the public `obsidian.d.ts` in one adapter file. Wrap each in `try/catch`,
  feature-detect at run time, and fall back quietly (do nothing, or a public alternative).
- Declare missing members by module augmentation, never `as any`:

  ```ts
  declare module "obsidian" {
    interface MenuItem { setSubmenu?(): Menu; }
  }
  // detect once: new Menu().addItem((i) => { has = typeof i.setSubmenu === "function"; });
  ```

- Common needs: the CodeMirror `EditorView` inside an `Editor` (`editor.cm`), vault config
  (`app.vault.getConfig`), opening your own settings tab (`app.setting.open()` then
  `openTabById(id)`). Each one guarded.
- Before relying on one, push a branch through the directory's "Review branch" to see whether the
  scanner objects.

## Reading view

- `registerMarkdownPostProcessor` sees one rendered section at a time, not the whole note. Work out
  block boundaries from `ctx.getSectionInfo(el)` and the source text when you need context.
- Read image sizes from loaded `<img>` elements (`naturalWidth` after `load`); never decode
  full-size images yourself. Keep Obsidian's lazy loading. A failed image gets a neutral
  placeholder that keeps the layout stable.
- A frontmatter property can switch the plugin off for one note (`myplugin: false`). Re-render that
  note's Reading views on `metadataCache.on("changed")`.

## Live Preview (CodeMirror 6)

- Block-level replacements need a `StateField` providing `Decoration.replace({ block: true, widget })`
  decorations; view plugins cannot replace across lines. Spike the widget approach first and get a
  go/no-go before building on it.
- Implement `eq()` on widgets so unchanged blocks are not rebuilt, and `ignoreEvent()` so your
  controls receive clicks.
- Arrow keys cannot enter a block widget. Decide on purpose what Up/Down and Backspace do around it;
  a key that silently deletes content is too easy to hit.
- Showing raw source when the cursor enters a widget makes the page jump; offering "show source"
  as an explicit action was better received.
- Write to the note with one `view.dispatch({ changes, selection, userEvent })` so it is one undo
  step; compute the changes in pure core code.
- Obsidian's own hover bar on embeds, its resize corner and its image context menu all sit on the
  same elements; join its bar (same classes, same corner) rather than adding a competing one, and
  build your own fallback if the bar is missing.
- Don't relayout on scroll or keystroke. Observe only affected blocks (`ResizeObserver`), batch with
  `requestAnimationFrame`, and compare before writing to the DOM.

## Print and export

Add `@media print` rules: `break-inside: avoid` on rows or pictures (not whole blocks, which wastes
pages and strands headings), `break-after: avoid` on the heading before a block.

## Gotchas

- Obsidian caches an image by its vault path, even across reloads; when regenerating previews, copy
  images into a freshly named folder.
- Obsidian renders README markdown differently from GitHub (an escaped pipe in a table shows
  literally). Preview the README inside Obsidian.
- "Force reload" may not pick up a new `main.js`; Cmd+P "Reload app without saving" does.
