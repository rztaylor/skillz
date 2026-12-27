---
name: frontend-ui
description: >
  Use when implementing, changing, reviewing, or testing browser or mobile UI:
  UI architecture, reusable components and helpers, state, API integration,
  forms, dialogs, tables, editors, responsive and adaptive layout,
  accessibility, CSS/design-system conventions, visual QA,
  interaction smoke tests, and UI build/test validation. Framework-agnostic
  with React/TypeScript and Compose Multiplatform guidance; uses repo-local
  project facts from AGENTS.md and .agents/facts/*.md for product tone, UI
  boundaries, local-only/security behavior, validation commands, dependency
  policy, and testing expectations.
---

# Frontend UI

Use this skill for browser and mobile UI implementation and review across
projects. Prefer the target repository's established frontend framework,
component library, styling system, state model, test tools, and API boundaries.

## Project Facts

Read `AGENTS.md`, then whichever of these cover the change:
`.agents/facts/frontend-ui.md`, any other UI or design-system facts,
`product.md`, `node.md`, and `testing.md`. If a needed policy is in neither
the facts nor the repository, ask instead of inventing one.

Use facts for durable project policy:

- product audience, design tone, information density, and UX priorities
- local-only, hosted, authentication, authorization, secret-handling, or other
  security boundaries
- frontend source roots, package manager, validation commands, smoke-test
  commands, and external prerequisites
- dependency policy and approved component, table, editor, chart, icon, form,
  router, state, and styling libraries
- component-layer locations, dependency direction, design tokens, shared
  layouts, component variants, and reusable UI-state conventions
- API boundary rules, including typed clients or generated clients

## Reference Routing

- Read `references/react.md` when the project uses React/TypeScript, the user
  asks for React work, or React-specific review guidance is needed.
- Read `references/browser-qa.md` when changing visible UI behavior, browser
  workflows, responsive layout, accessibility, visual rendering, smoke tests,
  or screenshot-based validation.
- Read `references/ui-architecture.md` for new or substantially changed UI,
  work spanning multiple routes or screens, reusable component or design-system
  work, or a review involving UI structure, duplication, or maintainability.
- Read `references/compose-multiplatform.md` for Kotlin Multiplatform, Android,
  iOS, or Compose Multiplatform UI implementation, review, or testing.

When current framework, component-library, browser or native platform API, or
test-runner behavior matters and local docs are insufficient, research official
documentation only.
Prefer primary sources such as framework, library, W3C/WHATWG/MDN, and test
runner docs. Do not use secondary posts as authority for current APIs.

## Small Changes

A fix, wording change, visual tweak, or addition that follows an established
pattern on one screen needs only this:

1. Read the component and the shared pieces it already uses.
2. Reuse the existing component, token, or helper for the change. If the same
   markup or rule already exists elsewhere, say so instead of consolidating it.
3. Cover the states the change affects, including keyboard and accessible
   names for any control it touches.
4. Run the relevant tests and look at the result in a browser at one desktop
   and one narrow width, plus the other theme when colors change.

Use the full workflow below for new screens or workflows, changes to shared
components, or work across several screens.

## Workflow

1. Classify the work: new UI, behavior change, API integration, state change,
   visual polish, accessibility fix, browser-test change, or review-only pass.
   For substantial new UI, new screens or workflows, or redesigns that change
   hierarchy, navigation, information architecture, or primary interactions,
   require an approved `ui-concept-design` handoff before editing implementation
   files. Do not require that gate for small tweaks, established-pattern
   additions, fixes, responsive corrections, refactors, or implementation of an
   already approved design.
2. Find the frontend root, build and test scripts, route structure, styling
   entrypoints, component layers, shared layouts, design tokens, state stores,
   API clients, hooks, helpers, and existing visual or browser-test setup.
3. Inspect every affected route and relevant adjacent route. Inventory existing
   owners for each visual primitive, interaction pattern, layout, UI state,
   formatter, validator, and data-access behavior the change needs.
4. Define the user flow and required states before editing: default, loading,
   empty, success, validation error, recoverable error, permission/auth state,
   and any destructive or security-sensitive confirmation.
5. For new, multi-route, or structurally significant UI, write a short ownership
   map before editing: route/page composition, feature components, shared
   patterns, primitives/tokens, shared hooks/helpers, and intentionally local
   pieces. Implement or extend the narrowest shared owner before adding another
   page-local version of the same semantic contract.
6. Implement or review against existing project patterns. Keep unique domain
   composition local; do not create speculative universal abstractions.
7. Re-scan the completed change for repeated markup, CSS declarations, raw
   design values, formatters, validators, API/state behavior, and loading,
   empty, error, or permission UI. Consolidate meaningful duplication or
   record why superficially similar cases have different contracts.
8. Verify with the narrowest useful checks first, then broaden according to
   risk and project facts: typecheck, lint, unit/component tests, build,
   browser smoke tests, accessibility checks, screenshots, and responsive
   desktop/mobile inspection.
9. When implementing an approved visual concept, render representative real
   application states and sizes, compare them with the approved direction, and
   reconcile material differences in hierarchy, spacing, typography, imagery,
   interaction affordances, and content density. Record intentional differences
   caused by platform conventions, accessibility, real content, or established
   component constraints.

## Implementation Rules

- Keep API calls behind the project-declared frontend API boundary when one
  exists, such as a typed client, generated client, route module, service
  wrapper, query layer, or framework loader/action boundary. Do not scatter raw
  `fetch`, GraphQL calls, RPC calls, or SDK calls through components unless the
  project already owns that pattern.
- Preserve existing framework and design-system choices. Do not add a
  framework, router, component library, table library, editor, charting package,
  state library, CSS system, icon set, or test runner unless the feature needs
  it and project facts allow the dependency.
- Keep route and page components focused on data boundaries, workflow
  orchestration, and composition. Do not let them independently own reusable
  visual primitives, layout conventions, formatting rules, or interaction
  patterns.
- Keep component boundaries aligned with responsibility: shell/navigation,
  route/page, data boundary, form, dialog, table, editor, visualization,
  shared controls, state/store, API client, and styling tokens.
- Reuse or extend an established owner before creating page-local markup,
  styling, behavior, or helpers. When two or more current or approved-scope
  consumers share the same semantic and interaction contract, give that
  contract one owner unless doing so would couple genuinely different domain
  behavior.
- Prefer explicit variants, slots, composition, and data-driven rendering over
  copied component forks. Do not build a broad component whose boolean flags
  merely encode unrelated pages.
- Keep state as close as practical, but use the established store, query cache,
  route data, URL state, or form state boundary when behavior must be shared,
  persisted, undoable, or coordinated across components.
- Route product-specific tone, density, copy style, safety copy, privacy
  behavior, local-only behavior, and destructive-action confirmations through
  facts and existing docs rather than shared-skill defaults.
- Follow established CSS/design-system conventions. Prefer tokens, variables,
  theme primitives, utility conventions, or component variants already used by
  the project before one-off colors, shadows, spacing, or bespoke controls.
- Put a repeated visual value in the established token or theme owner. Keep a
  literal local only when it is genuinely unique and the styling system permits
  it.
- Forms must have labels, validation, error messages, disabled/submitting
  behavior, keyboard submission where appropriate, and recovery paths.
- Dialogs, popovers, menus, tabs, comboboxes, and toolbars must have keyboard
  behavior, focus management, accessible names, escape/close behavior, and
  screen-reader semantics that match the project's interaction primitives.
- Tables and grids must handle empty data, loading, overflow, column sizing,
  keyboard reachability, sorting/filtering/pagination state when present, and
  mobile or narrow-width behavior.
- Editors and rich inputs must preserve focus, selection, keyboard shortcuts,
  controlled/uncontrolled ownership, validation, and autosave or persistence
  behavior defined by project facts.
- Every interactive control needs an accessible label or name. Icon-only
  buttons need visible or programmatic labels that browser tests can target.
- Check for no incoherent text overlap, clipped labels, broken wrapping,
  unexpected layout shift, or controls resizing from dynamic content across
  supported desktop and mobile widths.
- Treat secrets, tokens, connection strings, private data, and retained outputs
  according to project facts. Never expose them in browser state, URLs, logs,
  localStorage/sessionStorage, test fixtures, screenshots, diagnostics, or API
  responses unless facts explicitly allow the field and redaction behavior.

## Review And QA

For review-only tasks, lead with concrete findings, ordered by severity, and
cite files, components, routes, tests, or screenshots. Focus on correctness,
accessibility, API boundaries, state consistency, validation, responsive
behavior, reuse, design-system consistency, maintainability, security/privacy,
regressions, and missing tests.

For implementation tasks, finish with:

- files changed and the user-visible behavior
- shared components, helpers, hooks, tokens, and patterns reused or introduced
- intentionally page-specific implementations and why they remain local
- facts and project conventions applied
- validation commands run and their result
- browser, screenshot, responsive, or accessibility checks performed
- checks that could not be run and the remaining risk

Do not claim visual correctness from code inspection alone when a practical
browser or screenshot check is available.
