---
name: safe-git-pr-workflow
description: Enforce a feature-branch and pull-request workflow for repository code, configuration, script, and documentation changes. Uses repo-local project facts from AGENTS.md and .agents/facts/*.md when present.
---

# Safe Git PR Workflow

Use for any repository-tracked file changes. Skip for read-only tasks.

## Project Facts

Read `AGENTS.md`, then whichever of these cover the task:
`.agents/facts/safe-git-pr-workflow.md`, `git.md`, `release.md`, and
`planning.md`. If a needed policy is in neither the facts nor the repository,
ask instead of inventing one.

## Rules

- Never modify the remote default branch directly.
- Before changes: fetch, detect current branch, detect remote default branch, and check worktree status.
- If a network-backed git command such as `git fetch` fails because of a
  sandbox, rerun it once with the narrowest permission request the session
  offers instead of retrying variants.
- For GitHub-hosted operations (finding, creating, updating, and inspecting
  pull requests and workflow runs), use the GitHub tool the session already
  has: a GitHub connector when one is available, otherwise the `gh` CLI. Use
  local `git` for status, diff, branches, commits, and pushes. If neither can
  reach the repository, say so and ask how to proceed.
- These rules win over a plugin-provided publishing skill when they conflict.
- If on the default branch, create and switch to a feature branch before editing.
- If already on a non-default branch, verify that it is still active before reusing it.
- Treat a branch as completed and do not reuse it if its PR is merged, its PR is closed, its remote branch no longer exists, or its HEAD is already merged into the remote default branch.
- Before creating a new branch, check for existing unmerged remote work for the same task.
- If matching remote work exists, stop and ask whether to continue on that branch.
- Do not name the agent or its vendor in branch names, commit messages, PR
  titles, or PR bodies, and add no attribution to it, unless the user asks for
  that exact wording or it is the subject of the change.
- Prefer targeted commits. Stage only intended files, keep each commit focused
  on one coherent behavior change, bug fix, refactor, workflow change, or
  documentation update, and split unrelated work into separate commits when the
  user asks for commits.
- Before preparing a PR, review the diff once. `pre-pr-review` is that review
  when project facts or the user ask for a gate.
- Commit and push are separate requests. When asked to commit, stage only
  intended files and commit. Push when the user asks to push or to open a PR,
  or when project facts say commits are pushed.
- During ticket implementation, prefer incremental commits around one
  coherent feature, bug fix, refactor, or documentation update at a time. Run
  targeted tests or checks for that increment before committing, then use
  broader validation before moving the ticket to review.
- Before committing implementation changes, check project facts and repository
  docs for changelog, decision, or plan expectations, and stage those doc
  updates with the commit they explain. Ticket progress lives on the
  Flashheart board, not in git: checkpoint the ticket instead of committing
  progress notes, and never commit roadmap, backlog, or task-list files.
- Name the ticket in the PR: start the PR title with the ticket id, such as
  `ABC-42: Add saved card order`, and list every ticket the PR covers in the
  body. Commit messages may also carry the id. Do not put ticket ids in
  branch names unless project facts ask for it; claiming a ticket already
  records its branch.
- When the project keeps a changelog, commit its entry with the notable change
  it describes.
- Before committing changes to versioning, release notes, release blockers, or
  support boundaries, check the release-governance document declared in project
  facts and update it in the same commit when policy changes.
- Prefer detailed PR descriptions. Include the problem or motivation, a concise
  summary of the changes, important implementation notes, validation performed,
  tests or checks not run, user-facing behavior or docs impact, security or
  migration considerations when relevant, changelog/release-note impact, and
  known follow-up work or accepted risk, naming follow-up tickets by id.
- After a push that was not for a PR, ask whether to open one, unless the
  branch already has one.
- In PR descriptions, state whether the declared changelog was updated or why
  no changelog entry is needed. For release/governance PRs, mention SemVer or
  release-candidate impact when applicable.
- Treat a plain request to "open a PR" or "PR this" as a request for a
  ready-for-review PR when validation has passed and no material risk or
  incomplete work is called out. Open a draft PR only when the user explicitly
  asks for a draft, validation is incomplete, checks are failing, or the change
  is intentionally exploratory.
- Never approve or merge PRs.

## Useful Commands

Use local `git` commands for local branch and worktree state:

```bash
git fetch --all --prune
git branch --show-current
git remote show origin
git status --branch --short
git ls-remote --heads origin <branch-name>
git merge-base --is-ancestor <branch-name> origin/<default-branch>
git switch -c feature/<short-description>
git add <files>
git commit -m "<message>"
git push -u origin <branch-name>
```

Prefer a project git-state helper for routine branch/base/dirty summaries once
one exists. Use raw git commands when you need exact file lists, remote
mutation, staging, committing, pushing, or a detail no script exposes.

With the `gh` CLI, the matching commands for GitHub state are:

```bash
gh pr list --state all --head <branch-name>
gh pr view <number> --json state,mergedAt,baseRefName,files
gh pr create --base <base> --title "<title>" --body-file <file>
gh run list --branch <branch-name>
```
