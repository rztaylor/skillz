---
name: pre-pr-review
description: >
  Use before creating, publishing, or handing off a pull request to decide
  whether the current branch is ready. One diff-first review of correctness,
  safety, tests, structure, documentation, and ticket closure that ends in a
  PR gate verdict. Uses repo-local project facts from AGENTS.md and
  .agents/facts/*.md for project-specific risks, validation commands, and
  closure rules.
---

# Pre-PR Review

Answer one question: is it responsible to open a pull request for this branch
now? Review the change, not the codebase around it.

Review only. Do not edit, commit, push, or touch tickets unless the user asks
for that. If they asked to "fix before PR", finish the review first, then see
Fixing below.

This is the whole review. Do not load `find-tech-debt` or
`structural-refactorer` for it: they audit a codebase, and running them on
every change buries the faults that matter under old problems. Passing tests
or CI are evidence for this review, not a replacement for it.

During a run that the user started with `ticket-run`, that skill's own review of
each batch replaces this gate, also where project facts require it. Do not run
both.

## Context

1. Read `AGENTS.md`, `.agents/facts/pre-pr-review.md`, and only the other facts
   and specs that cover the changed area.
2. Find the base: the one the user or facts name, otherwise the remote default
   branch. Ask if it cannot be determined.
3. Read the branch diff from the merge base, plus uncommitted work that belongs
   to it. Leave unrelated dirty files out and name them.
4. Read the ticket the branch implements, with the `flashheart` skill.

Read a reference only when the change needs it:

- Kotlin Multiplatform, Android, or iOS:
  `references/kotlin-multiplatform-mobile.md`
- a release candidate, packaging, versioning, or publish workflow: apply
  `release-checks` as well

If a needed policy is in neither the facts nor the repository, say so instead of
inventing one.

## Review

Spend most of the effort on the first two. Read past the diff into callers and
state that the change depends on; that is where serious faults hide.

**Correctness.** Does it do what the ticket or request says?

- For each changed behavior, work through what happens when it fails halfway,
  runs twice, runs late, or gets empty, stale, or unexpected input.
- For state that is shown, confirmed, or awaited: can it change between the
  moment the user sees or approves it and the moment it is used? Follow each
  value back to where it is read.
- Errors reach the right place, and cancellation and cleanup still work.
- When you suspect a fault, prove it with a test or a small run in a scratch
  copy when that is practical.

**Safety and data.** Can it lose, overwrite, or misplace data? Do destructive
actions still need clear intent, and keep their preview, confirmation, or
rollback? Are secrets and private data kept out of logs, errors, fixtures, and
commits? Apply the project's own safety rules.

**Tests.** Changed behavior and its failure paths are covered, bug fixes have a
regression test, and the tests would fail without the change.

**Structure.** Judge only what this change adds or makes worse:

- code sits with the owner of that behavior, and entrypoints stay thin
- no speculative helper, option, or layer, and no unexplained fallback path
- no second copy of a rule or UI pattern that the project already has, unless
  the two really differ
- new code units, and units whose responsibility moved, have a correct boundary
  document

**User interface, when changed.** Existing components and tokens are reused;
loading, empty, error, and disabled states work; controls have names and work by
keyboard; and someone looked at the result rendered.

**Documentation.** Docs, specs, and the changelog match the new behavior where
the project keeps them. Durable decisions are in the decision log.

**Closure.** The branch has a claimed ticket. Every ticked criterion has
evidence, and unticked ones are named as remaining scope. The ticket's review
is written, and it has not been moved to done. Changed files belong together as
one PR. Without the Flashheart tools, report this as not verified.

## Levels

- **Blocking:** a fault this change adds or leaves in behavior it claims to fix,
  or a broken project rule. Must be fixed before the PR.
- **Should fix:** a real weakness in this change. The PR goes ahead only if the
  user accepts it.
- **Can track:** a real problem outside this change that meets the project's bar
  for a ticket. List it; create tickets only when the user or project facts say
  so.
- **Watch:** not certain enough to act on.

Every finding names the place, a concrete scenario in which it goes wrong, and
the fix. If you cannot describe the scenario, it is at most Watch. Problems
older than the change are never Blocking unless the change makes them worse or
claims to fix them. Report every serious finding, however many there are; leave
out matters of taste.

## Validation

Run the project's own checks for the changed area, then the broader check that
the facts name. Run browser, service, or network checks only when the scope
needs them. Report what was not run and why. Material validation that failed or
could not run means the gate does not pass cleanly.

## Fixing

Fix Blocking findings, and Should fix findings the user approved, with the
smallest safe change. Then check the fixes and what they touch, and rerun the
affected tests. Do not start the whole review again: a second full pass mostly
finds new small things. If a fix needs another round, tell the user why.

## Response

Give the verdict first, then findings by level (skip empty levels), then what
was run, what was not run, and any accepted risk. End with exactly one of:

- `PR gate: pass`
- `PR gate: pass with accepted risk`
- `PR gate: fail`

Open the PR only after a pass, or once the user has accepted the remaining Should
fix findings.
