# Plugin UI and UX

A plugin's UI lives inside someone else's app. It should feel like Obsidian, stay out of the way
until wanted, and never surprise the user with a change to their note or their view.

## Where each action lives

Decide this per feature and write it into the spec, so later features follow it:

| Surface | For | Rules |
|---|---|---|
| Right-click menu | One-click actions on the thing clicked | Offer an item only where it applies. Add to Obsidian's menu; never replace it. |
| Dialog (Modal) | Anything that needs a preview or the whole block in view | Changes apply on the confirm button as one undo step; Cancel, Escape and a click outside change nothing. |
| Hover controls | A visible way in, because right-click is invisible and absent on touch | One or two buttons at most. Join Obsidian's own hover bar where there is one. |
| Popover | How a block looks (sliders, toggles) | Live feedback as values change. |
| Commands | The keyboard route to the same actions | No default hotkeys. Same names as the menu items. |
| Settings tab | Plugin-wide defaults | Searchable (see below). |

When a newer interaction (dragging, a dialog) makes menu items pointless, remove the items and keep
the commands for the keyboard.

## Menus

- Order from the smallest, most related change to the largest: small moves, then larger restructures
  (move out, split, join), then the item that opens the editor, then destructive actions last in
  their own section. The safest likely choice sits nearest the pointer; the destructive one is
  hardest to hit by accident.
- Name non-destructive actions so they can't be read as deleting ("Move out", not "Take out").
- Show the current state: `setChecked(true)` on the active choice of a set.
- In Obsidian's own menus (`editor-menu`, `file-menu`), put the plugin's items in a submenu named
  after the plugin once there are more than a couple, so it is clear what they act on. Submenus are
  not public API: detect `setSubmenu` at run time and fall back to flat items in your own section
  (see `engineering.md`). The plugin's own menus stay flat.
- Use `setSection` to group, `setIcon` with Lucide names on every item or none.

## Never surprise the user

- Never switch the note between Source, Live Preview and Reading view on the user's behalf. Users
  may not know Source mode exists. If something is only visible in another mode, say so in the docs.
- Never move the scroll position when closing an overlay. Restore focus without letting the editor
  scroll to the old cursor.
- A key that would silently remove content should do something harmless instead (reveal the source)
  and leave removal to a named menu item.
- When an action reshapes what a dialog is showing (a split removes the selected item), close the
  dialog with a `Notice` saying what happened rather than leaving it on a stale view.
- Dropping something where the result can't be previewed (e.g. onto a block whose layout depends on
  its count) opens the editor on a draft with the change applied; nothing is written until confirm.

## Dragging

- Start from a visible grip in the hover bar; drags on the content itself fight text selection and
  Obsidian's own drag of embeds.
- Show the outcome while dragging: dim the source in place, draw a drop line or gap marker that
  follows the pointer, auto-scroll near the note's edges.
- Write the move as one transaction (one undo).
- Keyboard and touch need another route (commands, the editor). Verify touch on a real device before
  claiming it.

## Dialogs

- Build on one shared dialog shell (header, scrolling body, footer buttons, focus trap) so dialogs
  behave alike.
- Primary action on the right with `mod-cta`; Cancel beside it. Escape cancels.
- Two-column layout when wide (preview left, controls right), one column when narrow.
- The dialog edits a draft; the note changes only on confirm.

## Settings tab

- From Obsidian 1.13, implement `getSettingDefinitions()` returning groups
  (`{ type: "group", heading, items }`) of `{ name, id, desc, aliases, visible, render }` so Settings
  search finds the plugin's settings. Bumping `minAppVersion` for it is a user decision (see
  `publishing.md`): the directory treats any API newer than `minAppVersion` as an Error.
- Group settings under headings by what they affect. Short descriptions in sentence case. Hide
  settings that do nothing in the current configuration (`visible`) instead of disabling them.
- Show a small live preview for visual settings (a caption sample, a colour swatch).
- Name settings after what the user sees ("Patchwork button"), not the implementation.

## Visual language

- Use Obsidian's CSS variables for every colour, radius, font and spacing, so the default theme,
  community themes, and light and dark all work. Check both themes for every visible change.
- Fixed colours only where content requires it (captions over photos), and then with a band or
  shadow that reads on any picture.
- Built-in Lucide icons first. Draw a custom icon only when no built-in reads right at 16 px, and
  test the meaning with the user: an "align" icon can read as aligning text, and "none" may need to
  be the picture struck through rather than one more position.
- Hint at what an option will do when the effect isn't visible in this mode (a dashed placeholder
  where text will wrap, with a small arrow).
- Hide an Obsidian control that does nothing in your state (a resize corner on an element whose size
  you control) rather than letting it appear broken.
- Check widths of about 390, 768 and desktop, "Readable line length" on and off, and a popout window.

## Wording

- Plain words for what the user sees ("picture", "Move out of gallery"). No internal terms in UI
  text, notices or docs.
- Sentence case everywhere (lint enforces it on many UI calls). No "Click here".
- Notices say what changed and, if it failed, what to do.

## Designing a substantial new interaction

Mock three structurally different concepts (e.g. dialog, in-place handles, sidebar inspector), let
the user pick or combine, then build a throwaway prototype in the real app to prove the risky part
(drop line, auto-scroll, one-step undo) before the real build. Record the choice and what it rules
out in the decision log.
