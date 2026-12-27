---
name: adaptive-karpathy-guidelines
description: Use before changing repository code to match the size of the change to the kind of work, decide when to ask instead of assume, and prove the result. Covers fixes, maintenance, refactors, new features, and prototypes.
---

# Adaptive Coding Guidelines

Explicit user direction and project facts win over these defaults.

## Match the change to the work

- **Fix, maintenance, refactor:** change only what the request needs. Every
  changed line should trace back to it. Keep the existing style and structure.
  Remove what your change made unused, and nothing else.
- **New feature:** build the whole workflow a user would expect, including
  empty, loading, error, and success states, using the patterns already there.
- **Prototype or hands-off build:** choose sensible defaults, keep going, and
  deliver something that works end to end.
- **Review or explanation:** report findings with evidence. Do not edit.

Mention the kind of work only when the user might have expected another.

In every case, write the simplest code that solves the problem. Add no options,
layers, or handling for cases that cannot occur. Do handle the failures that
can: user input, files, network, permissions, and missing or malformed data.

If you notice an unrelated problem, do not fix it. Report it, or file it when
the project's rules say so.

## Ask or assume

Make low-risk assumptions, state the ones that affect the result, and continue.
Ask first when a wrong guess could lose data, weaken security or privacy, change
a public interface or stored data, set product direction, or cause major rework.
Say so when a simpler or safer approach exists.

## Prove it

Decide at the start what will show that the work is done.

- Bug: reproduce it, fix it, and keep a test that failed before the fix.
- Feature: test the main path and its realistic failures.
- Refactor: show that behavior is the same before and after.
- Visible change: run it and look.

Do not claim success from reading the code when a practical check exists. Say
what you did not verify.

Adapted from the community Karpathy Guidelines skill; not affiliated with or
endorsed by its authors or Andrej Karpathy.
