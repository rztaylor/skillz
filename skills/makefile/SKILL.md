---
name: makefile
description: Use when creating, changing, reviewing or standardising a Makefile or a project's developer commands (run, build, test, check, install, release and the like), when moving npm, script or other task-runner commands to make, or when asked what a project's commands should be called. Defines one standard set of make targets and what each must do, with a template and a checker. Uses repo-local project facts from AGENTS.md and .agents/facts/*.md when present.
---

# Makefile

Every project answers to the same commands, so a person or an agent who knows
one project can work in the next without looking anything up. `make` is the
front door whatever the language behind it.

## Project Facts

Read `AGENTS.md`, `.agents/facts/testing.md` and `release.md` if present, then
the existing Makefile, package scripts, `scripts/` and CI workflows. A project
fact that departs from this standard on purpose wins; say so in the summary.

## The standard commands

**In every project:**

| Command | Does |
|---|---|
| `make` / `make help` | Lists the commands, each with one line. The default goal. Changes nothing. |
| `make test` | Runs the tests, and only the tests. Fast enough to run often. |
| `make check` | Everything CI requires before a merge: formatting check, lint, types, tests, build. CI runs this same command. Changes no tracked file. |

**When the project has the thing:**

| Command | Does |
|---|---|
| `make setup` | Gets a fresh clone ready: installs dependencies and tools. Safe to repeat. |
| `make run` | Starts the product as a person would try it, building first if needed. Stays in the foreground, or opens the app and returns. |
| `make build` | Produces the build output. |
| `make watch` | Rebuilds, or reloads, on every change until stopped. |
| `make lint` | Static checks. Changes nothing. |
| `make fmt` | Rewrites source files in the project's format. |
| `make clean` | Removes generated files only: never user data, settings or `.env`. |
| `make install` | Puts the build where it is used: an app folder, a binary on the path, a test host. Never "install dependencies"; that is `setup`. |
| `make start` / `stop` / `restart` / `status` / `logs` | Services that run in the background. `run` is the foreground one. |
| `make package` | Builds the files a release publishes. |
| `make bump VERSION=1.2.3` | Sets the version everywhere it is written. |
| `make deploy` | Changes something outside this computer. Nothing else depends on it, and CI or an explicit request runs it. |

**Variants** add what differs after a hyphen: `test-integration`, `run-phone`,
`build-debug`, `install-plugin`, `check-docs`. The plain name is the usual case
or all of them together. Project-only commands (`migrate`, `import-data`) are
fine; use a plain verb that is not in the tables.

## Rules

1. **A standard name keeps its meaning.** If a project has no use for one,
   leave it out. Do not add a stub, and do not give the name another job.
2. **One definition.** The Makefile is the only public place a command is
   defined. Remove package scripts that only repeat it. Keep one only when an
   outside tool calls it by name, and then make the target call it.
3. **CI calls make.** Workflows run `make check`, not a copy of its steps, so a
   local pass means the same thing. Steps that only CI needs stay in the workflow.
4. **Short recipes.** More than about five lines of shell, or any real logic,
   goes in `scripts/` and the target calls it.
5. **Every public target has a `## description`** saying what the person gets.
   A helper target has none, so it stays out of the list.
6. **Options are variables** with a default, described in the header comment or
   the target's line: `make run PORT=8080`. A missing required one stops with
   the exact command to type.
7. **Ready from a fresh clone.** Targets that need dependencies depend on them
   (see the template), so nobody has to remember `make setup`.
8. **Nothing surprising.** `test`, `check`, `build` and `lint` never publish,
   deploy or touch real data. A target that deletes data, or acts on more than
   this project, says so in its description and needs an explicit variable.
9. **Portable.** macOS ships GNU Make 3.81: no `.ONESHELL`, `$(file ...)`, `!=`
   or grouped targets (`&:`). Recipes run in `/bin/sh`. Tabs indent recipes.
   Quote paths.
10. **Works from a git worktree**, if the project uses them: find shared things
    beside the main checkout through `git rev-parse --git-common-dir`.

## Old names

| Found | Becomes |
|---|---|
| `validate`, `verify`, `ci`, `preflight` that gates a merge | `check` |
| `install`, `deps`, `bootstrap`, `init` that fetches dependencies | `setup` |
| `dev` | `run` if it starts the product, `watch` if it only rebuilds |
| `serve`, `up` / `down` | `run`, or `start` / `stop` in the background |
| `format` | `fmt` |
| `test` that also lints or builds | `check`, with `test` cut back to the tests |
| `dist`, `release` that only builds files | `package` |

Rename outright, with no aliases, unless people outside the project use the old
name. Then keep it for a while as a target without a description.

## Workflow

**New Makefile.** Start from `assets/Makefile`. Delete every target the project
has no use for and fill in the rest from what the project already runs.

**Existing project.**

1. List today's commands: Makefile, package scripts, `scripts/`, CI, docs.
2. Map each to the standard. If the user asked for advice, or a rename would
   break people outside the project, show the map and stop there. Otherwise go on.
3. Change the Makefile, then every caller in the same change: CI, hooks, living
   docs, `AGENTS.md`, facts and error messages that tell people what to type.
   Dated records such as changelogs and decisions keep the old names.
4. Search for the old names again and account for each one left.

**Prove it.** Run `scripts/check-makefile.sh <project folder>` from this skill's
folder, which reports missing, misnamed and undescribed targets. Then run `make`, `make check` and each
target you changed that is safe to run. Say which you did not run.
