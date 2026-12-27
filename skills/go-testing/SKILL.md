---
name: go-testing
description: Use when adding or changing Go tests, frontend-adjacent Go validation, fixtures, test harnesses, CI checks, or regression coverage. Uses repo-local project facts from AGENTS.md and .agents/facts/*.md when present.
---

## Project Facts

Read `AGENTS.md`, then `.agents/facts/go-testing.md`, `go.md`, and
`testing.md` when present. If a needed policy is in neither the facts nor the
repository, ask instead of inventing one.

When this skill is active:
- read and apply `document-code-boundaries` and its Go reference when tests
  create a Go package or reveal an ownership question
- before adding or moving tests for a Go package, read its `doc.go`
  when it has one, and those of candidate owner packages; align tests with
  the documented responsibility
- prefer project validation scripts such as `scripts/test.sh` and
  `scripts/check.sh` once they exist; until then, use targeted raw Go commands
  with writable caches in the Codex sandbox
- prefer a compact project validation helper when one exists; otherwise keep
  raw `go test` output focused on the changed packages
- check prerequisites before broader validation when local services, browsers,
  external tools, network, or generated frontend assets are uncertain
- when running raw `go test`, `go test -cover`, or `go build` commands in
  Codex, set a writable cache such as `GOCACHE="$PWD/.cache/go-build"` first;
  the default Go cache under the user home directory may be outside the
  sandbox write boundary
- do not start integration tests, live network calls, destructive filesystem
  flows, or heavyweight local services unless the task scope requires them or
  the user asks for release/integration validation; verify prerequisites first
  and report unavailable services as skipped validation gaps
- do not add `doc.go` to an existing package only because tests touch it; add
  it for a new package, when ownership changes, or when project checks need it
- place tests in the package that owns the behavior under test; do not keep tests in an orchestration package after behavior has moved to a focused package
- if test placement reveals unclear, drifting, or contradictory package
  responsibilities, update every affected `doc.go` or flag the unresolved
  boundary issue before adding broad coverage
- use table-driven tests for parsing, validation, and output variants
- test CLI behavior through package APIs with in-memory stdout and stderr
- use `t.TempDir` for filesystem tests and keep fixtures small
- fake HTTP clients, clocks, filesystems, and external services instead of using live dependencies in CI
- assert exit codes and user-facing messages for CLI errors
- add focused golden, snapshot, or equivalent string-shape tests for default
  human CLI output when changing prompts, warnings, summaries, or errors; cover
  line order, blank-line grouping, action-prompt wording, and metadata noise
  budget
- add regression tests for bug fixes when the behavior has a practical test surface
- keep tests deterministic and safe to run with `go test ./...`
- keep fixtures small and scrubbed; never commit real cookies, authorization
  headers, API keys, personal documents, or private user data
