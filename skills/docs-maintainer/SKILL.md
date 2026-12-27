---
name: docs-maintainer
description: Use when adding or updating project docs, specs, decisions, implementation plans, planning-docs housekeeping, command or local-server references, configuration docs, release governance, changelog entries, or release notes. Uses repo-local project facts from AGENTS.md and .agents/facts/*.md when present.
---

# Docs Maintainer

## Project Facts

Read `AGENTS.md`, then whichever of these cover the task:
`.agents/facts/docs-maintainer.md`, `docs.md`, `architecture.md`,
`release.md`, and `planning.md`.

Use the locations and policies declared there or already established by the
repository; do not assume defaults. If a location is in neither, ask instead
of creating one. Boundary documents are the exception: they follow the
defaults in `document-code-boundaries` and live beside the code they describe.

## What Belongs In The Repository

Repository docs hold durable truth: product scope and direction, specs,
architecture and boundary docs, decisions, user and developer docs, command
and configuration references, the changelog, and release governance.

Day-to-day work lives on the Flashheart board, not in repository docs. Do not
write or extend roadmap indexes, roadmap-item briefs, backlogs, feature or bug
lists, idea lists, TODO lists, or debt registers in the repository. Create or
update tickets through the `flashheart` skill instead, or, when its tools are
unavailable, list the follow-ups in the response or PR body. User-facing
"known limitations" in user docs or release notes are documentation, not a
backlog, and stay.

If the repository still has a legacy roadmap index or briefs, do not extend
them; offer the planning migration in `repo-setup`.

## When This Skill Is Active

- keep docs grounded in current repository state
- update docs when commands, flags, local-server behavior, API shape, output
  formats, config, file safety behavior, packaging, or architecture change
- follow user-doc, reference-doc, syntax, and example style rules declared in
  project facts before editing user-facing documentation
- route content to the user, developer, reference, spec, plan, release, or
  decision locations declared in project facts; when a location is missing,
  inspect the existing repository structure and propose adding the fact before
  creating a new durable docs tree
- read and apply `document-code-boundaries` when package, module, service, or
  component responsibilities, boundaries, or ownership move; keep canonical
  boundary documents concise and prevent API inventories, examples, history,
  planning, setup guidance, or implementation detail from accumulating there
- keep product direction short and durable in the location declared in project
  facts, normally a Direction section of the product doc; concrete sequencing
  belongs in Flashheart workstream and ticket dependencies
- when a ticket, brainstorm, or review produces a durable product,
  architecture, compatibility, or keep/reject decision, record it in the
  declared decision log; the board is not in git, so rationale that only lives
  on a ticket is lost to other checkouts, CI, and collaborators
- when the project keeps a changelog, add a curated entry for notable
  user-facing, release, safety, compatibility, packaging, support-policy, or
  validation changes
- user docs should show friendly default examples that lead with outcomes,
  recovery paths, and next actions; keep low-level internals in
  inspection/detail docs unless they are the user's immediate decision point
- use Keep a Changelog categories: `Added`, `Changed`, `Deprecated`,
  `Removed`, `Fixed`, and `Security`; write curated entries, not raw commit
  subjects
- when a change adjusts versioning, support boundaries, release blockers, or
  changelog policy, update the release-governance and durable decision
  locations declared in project facts
- document secret handling and destructive-action behavior where relevant
- avoid documenting planned behavior as implemented unless the status is explicit

## Implementation Plans

Detailed implementation plans, such as ExecPlans, are short-lived repository
files. They never go into Flashheart.

- use the plan location, naming, and complex-change triggers declared in
  `.agents/facts/planning.md`; name each plan after its ticket, such as
  `<ticket-id>-short-kebab-title.md`, and link the plan path in a ticket note
- keep acceptance criteria, status, and follow-ups on the ticket; the plan
  holds only the detailed steps, design notes, and validation approach needed
  to implement it
- delete the plan once the ticket's work is done and any durable decisions,
  implemented behavior, validation requirements, and follow-up work have moved
  into durable docs or follow-up tickets
- delete stale or abandoned plans; keep a plan only while it is active

## Planning Docs Housekeeping

Keep the docs a change touches in this state. A sweep of the whole repository
is its own task, done when the user asks for it:

- keep `.agents/facts/` present-tense and policy-oriented; do not store project
  history, completed migration notes, stale branch strategy, task lists, or
  implementation journals there
- move completed outcomes, durable rationale, compatibility decisions, and
  release-impact summaries into the changelog, specs, decisions, release
  governance, or user/developer docs as appropriate
- delete completed or stale implementation plans as described above
- before finishing a PR, search docs and facts for the names, commands,
  behavior, and gates that this change altered, and correct what it made
  untrue; mention other stale content instead of fixing it
- when the user asks for a docs-maintenance pass, search all docs and facts for
  stale branch names, completed implementation history, task or bug lists that
  belong on the board, obsolete command names, superseded architecture, and old
  validation gates
