# skillz

Reusable Codex skills.

This repository stores generic skills: project-agnostic operating instructions
that another Codex instance can apply inside many repositories. A skill in this
repo should teach a workflow, review posture, boundary rule, or reusable
engineering habit. It should not encode facts about a specific project.

Project-specific knowledge belongs in the project that uses the skill, normally
under `AGENTS.md` and `.agents/facts/*.md`.

## Direction

The goal is to avoid one-off skill forks like "the review skill for project A"
and "the review skill for project B" when the underlying work is the same.
Instead, this repo should contain one generic skill that:

1. defines the reusable workflow
2. reads repo-local facts from the target project
3. falls back to repository evidence when facts are missing
4. captures or proposes missing facts for future runs

That pattern keeps shared behavior in one place while allowing each project to
keep its own product, architecture, docs, release, planning, safety,
validation, and git policy close to the code it describes.

## Where Work Is Tracked

Day-to-day work (features, bugs, tech debt, ideas, follow-ups, dependencies,
and status) lives on the user's Flashheart board, through the `flashheart`
skill and MCP tools. Skills in this repo create and update tickets there; they
do not write roadmap indexes, roadmap-item briefs, backlogs, or bug lists into
the consuming repository.

The consuming repository keeps durable truth: product scope and direction,
specs, architecture and boundary docs, decisions, user docs, the changelog,
release governance, and `.agents/facts/`. Detailed implementation plans are
the one transient exception: they live in the repository, named after their
ticket, and are deleted when the work closes. They never go into Flashheart.

Flashheart installs and owns its own skill, so `skills/flashheart/` is
ignored here; change it in the Flashheart project. For repositories that
still keep a roadmap in docs, `repo-setup` carries the migration:
`skills/repo-setup/references/planning-migration.md`.

`ticket-implementation` replaces the former `roadmap-implementation` skill.

## Layout

Skills live under `skills/<skill-name>/`.

Required:

- `skills/<skill-name>/SKILL.md`: the skill metadata and core instructions

Optional:

- `skills/<skill-name>/references/`: generic reference material that applies
  across projects, such as language-specific refactoring guidance
- `skills/<skill-name>/scripts/`: reusable, project-neutral helper scripts
- `skills/<skill-name>/assets/`: reusable, project-neutral templates or assets

Do not add extra docs inside a skill folder unless the skill needs them at run
time. Keep the top-level `README.md` as the human and LLM-readable map of the
repo.

Reusable prompts live under `prompts/`. Start with
`prompts/migrate-product-skills.md` when migrating a product repository from
legacy `.agents/skills/` to these shared skills plus tracked `.agents/facts/`.

Repository utilities live under `scripts/`. The identity-rewrite utility is
backup-first and confirmation-gated; read `scripts/README.md` before using it
against public history.

## The Generic Skill Pattern

A generic skill should start by reading project context from the consuming
repository:

1. `AGENTS.md`
2. `.agents/facts/<skill-name>.md`
3. neighboring facts that affect the task, such as:
   - `.agents/facts/product.md`
   - `.agents/facts/architecture.md`
   - `.agents/facts/docs.md`
   - `.agents/facts/testing.md`
   - `.agents/facts/release.md`
   - `.agents/facts/planning.md`
   - `.agents/facts/git.md`
   - language facts such as `.agents/facts/go.md`
4. repository structure, scripts, package files, docs, and CI config when facts
   are missing

The skill should use facts for durable project policy and use repository
evidence for the current task. Keep this part to a few lines: name the facts the
skill needs and say to ask when a needed policy is missing. `repo-setup` owns
proposing and creating facts, so other skills do not repeat that.

Mention other skills freely, but make one mandatory only when the work cannot be
done without it. `ticket-implementation` is the skill that assembles others for a
ticket; chains of required skills repeat checks and slow every change down.

## Project Facts

Facts are small, present-tense markdown files in the target project. They are
the durable memory layer for project-specific details.

Good facts describe:

- product shape, audience, and safety boundaries
- architecture and ownership boundaries
- documentation locations and update policy
- validation commands, test boundaries, and external prerequisites
- release, changelog, compatibility, and support policy
- planning: Flashheart project key, plan location and lifecycle, decision log
- git, branch, commit, PR, and review policy
- skill-specific project rules, such as `.agents/facts/pre-pr-review.md`

Facts should distinguish decisions from unknowns. Use `Decision needed:` for
material choices the project has not made yet.

Facts should not become an implementation diary. Keep completed history, stale
branch names, old migration notes, and one-off task commentary out of
`.agents/facts/`.

## Rules For Skills In This Repo

- Never store project-related information inside skills in this repo.
- Do not hard-code project names, product language, package ownership, private
  workflows, branch policy, tickets, validation commands, release rules,
  docs paths, safety rules, or domain-specific behavior in shared skills.
- Put project-specific details in the consuming project's `.agents/facts/`
  files, then teach the skill how to find and apply those facts.
- Prefer one generic skill plus project facts over multiple project-specific
  copies of the same skill.
- Keep `SKILL.md` focused on reusable procedure. Move long but generic detail
  into `references/` only when progressive disclosure helps.
- Use scripts only for reusable, deterministic work that is not tied to one
  project's layout or private tooling.
- When facts are missing, infer carefully from the target repository and record
  the gap. Do not invent policy.
- Keep examples generic. Use placeholders such as `<project>`, `<package>`, or
  `<validation-command>` when a concrete project value would leak into the
  shared skill.

## Adding Or Updating A Skill

Before adding a new skill, check whether an existing generic skill can cover
the workflow by reading additional project facts. Create a new skill only when
the reusable procedure is meaningfully different.

When updating a skill:

1. Identify which parts are reusable workflow and which parts are project facts.
2. Keep the reusable workflow in `SKILL.md`.
3. Route project-specific decisions through `.agents/facts/`.
4. Name the facts the skill needs in a few lines; leave capturing new ones to
   `repo-setup`.
5. Validate that the skill still makes sense in a different repository.

The intended shape is simple: shared skills stay portable, project facts stay
local, and Codex can combine the two without copying project policy into this
repo.
