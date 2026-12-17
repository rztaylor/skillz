# Listing, README and media

People decide in seconds, mostly from the carousel slides and the first screenful of the README.

## What the listing page shows

Icon, name, author, downloads, short description, an Add to Obsidian button; a carousel of up to 5
desktop images (1200x800) and 5 mobile images (900x1600), JPEG, PNG or WebP, up to 5 MB each; then an
excerpt of the README with "Show more". A sidebar shows About (the long description, plain text,
line breaks dropped), categories, version, platforms (from `isDesktopOnly`), licence and funding.

## Listing text

- **Short description** = `manifest.json` description: one sentence on the benefit, not the
  mechanism ("Galleries and collages that arrange themselves around your pictures, cropping as little
  as possible."). Avoid comparisons that imply features you lack.
- **About**: one short paragraph, no version number, so it only changes when the pitch does. Open
  with the user's benefit, say how it works in the user's terms, end with the reassurance ("It's all
  plain markdown."). Put what's new in the README instead.
- **Categories**: only ones a searcher would use to find this kind of plugin; say why others were
  rejected.
- **Icon**: a Lucide icon on a coloured tile, chosen in the form (not uploaded). It must read at
  20 px on a 32 px tile in search results. Avoid icons and colours that look like a similar plugin's;
  white icons are faint on cyan, pink and yellow tiles.
- Offer the user two or three options for each with a recommendation; record the chosen text in the
  repo, since the directory is the only other copy.

## Carousel slides

Designed slides beat raw screenshots. The pattern (`assets/slides-template.html`):

- 1200x800, near-black background (`#050506`), a soft radial glow behind the capture in the slide's
  accent colour.
- Left column (72 px in, about 440 px wide, vertically centred): a headline of 4 to 7 words at ~58 px
  bold with the key phrase in the accent colour, then a one- or two-line subtitle at ~24 px in grey.
  Slide 1 adds the icon tile and name above the headline and uses the short description as subtitle.
- Right: a real capture of the plugin in Obsidian, whole, with all four rounded corners showing, a
  thin light outline and a deep shadow, and at least 48 px margin on every side. Captures running off
  the edge look like broken cropping on the directory page. Trim a long note at a natural break.
- Optionally a markdown panel under the subtitle (monospace on a slightly lighter panel, syntax
  dimmed, key token in the accent) to show "plain markdown in, result out".
- A different accent per slide; consistent layout across all five.
- A five-slide story: (1) the promise, on a real note, (2) how simple the input is, (3) the signature
  interaction, (4) the depth of control, (5) the reassurance (e.g. plugin on vs off, side by side,
  labelled). Rework the deck when a release adds a headline feature.
- Mix themes: mostly dark (photos and accents stand out), one or two light so both are shown.
- No mobile slides while desktop only.

### Capturing for slides

- Test vault, default theme, the plugin's default settings, Reading view unless the slide is about
  editing.
- Narrow the window and zoom Obsidian in (Cmd+= steps of 1.2x; about 120-144%) so text stays sharp
  once scaled to ~600 px wide. Include the window's tab bar for an app feel; leave out the menu bar
  and status bar.
- Save captures as JPEG without metadata in `docs/media/listing/captures/`.
- Restore notes, settings, zoom, theme and sidebars afterwards.

### Rendering

`scripts/render-slides.mjs` loads `slides.html?slide=N` in headless Chromium
(`--window-size=1200,800 --force-device-scale-factor=1 --screenshot=…`), writes `slide-N.png`, and
fails if a slide is not 1200x800 or is over 5 MB. Fonts are the system's (`-apple-system`), so
render on the same OS each time. Open the HTML without a query to see all slides stacked. Look at
every PNG before handing it over.

## README

The README is shown in Obsidian's plugin browser, on GitHub and as the excerpt under the slides, so
it is a homepage, not a manual:

1. Name, then a hero screenshot of a real note, then a short pitch; then one low-key "New in x.y"
   paragraph (no heading, no changelog link), replaced each minor release.
2. Install from inside Obsidian in one short paragraph, linking to a manual install section.
3. The plain markdown next to what it produces, and the "nothing is locked in" principle.
4. A tour: one screenshot and one or two sentences per feature.
5. Quick start: the visible controls first, then the markdown, then a link to the user guide.
6. A short syntax table and known limits; manual install; licence.

- Media URLs must be absolute `https://raw.githubusercontent.com/<owner>/<repo>/main/docs/media/…`;
  relative paths don't resolve in the plugin browser.
- The full reference (every setting, command, parameter, keyboard use) goes in `docs/user/Guide.md`,
  which may use relative image paths since only GitHub shows it.
- Preview the README in Obsidian before pushing: copy it into the test vault with images rewritten
  to local copies in a freshly named folder (Obsidian caches images by path) and
  `myplugin: false` in its frontmatter so your own plugin doesn't restyle it.
- Give the hero image a thin border if its edge disappears against the directory's dark card.

## Screenshots

- One theme per image; mostly dark, a few light. Default theme.
- Crop to content: no sidebars, tab bar or status bar for README images.
- A composite (markdown → arrow → result) on the theme's page colour, the markdown on a slightly
  lighter panel.
- Label a control with a callout label and an arrow that stops short of it, so the control stays
  visible.
- JPEG quality ~86, progressive, metadata stripped, under ~300 KB each.
- Keep a table in the repo of each image: file, what it shows, note and view, theme, so it can be
  retaken after UI changes.
- GIFs only where motion is the point, at most two: `ffmpeg` two-pass palette at 960 px, 15 fps
  (`palettegen=stats_mode=diff`, `paletteuse=dither=sierra2_4a`), under 2.5 MB.

## Announcement

One paragraph for the forum's Share & showcase and Discord, posted by the user: what it does, how it
works in one sentence, the headline features, the plain-markdown reassurance, and platform limits.
