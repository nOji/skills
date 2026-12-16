---
name: prepare-skill-release
description: Prepare every canonical skill for an explicitly requested release by discovering source definitions, checking publication coverage and staleness, and regenerating only missing or outdated standalone distributions.
metadata:
  internal: true
---

# Prepare the publishable skills

Run only on explicit release preparation requests.
This is an agent-driven build without a committed script or injection markers.
Every skill must work when installed alone from the remote repository.
Package each skill's local resources and preserve any remote workflows its definition explicitly references.

## 1. Inventory

Find every publishable definition, including hidden and untracked Markdown files:

```bash
rg --files --hidden --no-ignore -g '*.md' src/skill-definitions
```

Read each definition and validate YAML frontmatter, unique `name` and agreement with the filename stem.
Report invalid or ambiguous inputs without silently excluding or renaming them.
Build a temporary inventory of source paths, canonical names, required modules, companion files, output directories and freshness decisions.
Include any matching `src/skill-resources/<name>/` tree as an input to that definition.
Only this inventory determines public names, including new skills without prior output.
Keep maintainer skills outside public discovery.

## 2. Compose each standalone package

Read all canonical inputs completely before comparing or generating.

### Exact-copy packages

**Publish `plan-ahead` with its handoff guide.**
Copy `src/skill-definitions/plan-ahead.md` unchanged to `skills/plan-ahead/SKILL.md`, the contents of `src/skill-resources/plan-ahead/` into the package root and `src/explicit-only.openai.yaml` to `agents/openai.yaml`.
Keep the GitHub references for grilling, co-review and orchestration intact.
These workflows supply their own runtime and review instructions.
Do not inject those modules into the planner.

**Publish `ask-out` unchanged.**
Copy `src/skill-definitions/ask-out.md` byte-for-byte to `skills/ask-out/SKILL.md`, including its explicit-invocation frontmatter.
Copy the contents of `src/skill-resources/ask-out/` recursively into that same package root, preserving paths, bytes, executable bits and binary assets.
Copy `src/explicit-only.openai.yaml` unchanged to `agents/openai.yaml`.
These are its complete inputs.
Never rewrite, reformat, compose, inject modules or add harness references, parent guides, delegation rules or the review protocol, even during forced regeneration.
Its local server, CLI and optional T3 notifications do not delegate to child agents.
Ignore developer tests in `src/tests/` and never include caches, session data, downloaded tools or local secrets.
Reject symlinks, path collisions or unexpected runtime artifacts in canonical resources before copying.
Only copy resources declared by the canonical inventory.

### Composed packages

For the remaining skills, derive requirements from each definition's references, roles and completion rules, including optional and fallback paths.
Include transitive dependencies.

| Condition | Required contents of `skills/<name>/` |
| --- | --- |
| Always | `SKILL.md` with valid matching frontmatter and complete definition, plus `src/explicit-only.openai.yaml` copied to `agents/openai.yaml` |
| Launches or continues children, or needs either runtime or delegation rules | Embed `src/child-runtime.md` and `src/delegation.md` in the entrypoint and copy `harness-cli.md`, `codex.md` and `claude.md` unchanged from `src/` beside it |
| Uses shared review or either shared completion mode | Embed `src/review-protocol.md` and include its runtime and delegation dependencies |
| Uses independent review rules | Preserve those rules without adding shared review solely because review occurs |

Embed each required module exactly once per entrypoint, preserving complete meaning, coherent headings and local anchors.
Keep local resources independent of sibling installation paths and symlinks.
Preserve declared GitHub workflows and their relative companion lookups without requiring local copies.
If a required behavior cannot be packaged from canonical inputs, report the gap and leave that release incomplete.

Place the runtime gate before child discovery, launch or continuation.
Orchestrator runs use embedded rules and native records alone.
CLI runs read the adjacent CLI reference completely, plus only the matching parent guide for Codex or Claude Code.
Other parents use their native managed facility.
Name the companion files in the gate but keep CLI commands, local run storage and parent mechanics in the companions.
Keep runtime-independent rules embedded.

## 3. Determine freshness

Inspect Git history, status, staged and unstaged changes and untracked inputs across the inventory, shared sources, this skill and `skills/`.
A clean tree alone cannot establish freshness.
Compare canonical and generated name sets for additions, removals and renames.
Compare each package against its required files, complete semantics and isolation checks below.

Generate missing packages and refresh only semantic, structural, composition or isolation drift, stale copies or explicitly forced outputs.
Leave aligned output byte-for-byte unchanged unless forced.
For exact-copy packages, any missing, extra or byte-different file, including a formatting difference, is drift.
For composed packages, formatting alone does not justify rewriting.
Unrelated documentation and release invocation alone never justify rewriting.

## 4. Generate

Apply the exact-copy or composition rules above under each affected canonical name.
Use existing output for continuity only in composed packages, with canonical sources authoritative.
Preserve command examples, permissions, prompt boundaries, ownership and completion rules.
Keep only the files specified by each package's composition.
Remove stale outputs, redundant modules, source commentary, temporary files and symlinks after confirming ownership through Git status and history.
Preserve unrelated work.
Do not modify canonical sources during preparation without separate authorization.

## 5. Validate and report

For **every** package, including unchanged ones, copy just its directory to a clean temporary location outside the checkout without following symlinks.
Assess that copy with no repository files, sibling skills or globally installed skills assumed.
Check identity, exact companion copies, module completeness and uniqueness, local links and anchors.
For composed packages verify that `SKILL.md` names required companion files without embedding harness CLI commands or local run-storage mechanics.
Reject symlinks and local package references escaping the directory.
Check declared remote workflow links separately from packaged files.
Trace each workflow from entry through completion, including failure recovery and fallbacks.
For each delegated role verify that the standalone route supplies all necessary instructions in the prompt without assuming the child has any skill installed.
Perform this inspection without launching children.

For `plan-ahead`, verify the exact definition, `references/final-response.md` and invocation policy.
Trace project overrides, GitHub workflow references and the handoff with and without T3.
Model suggestions in the planner remain editable until the owner selects them.

For `ask-out`, compare the complete relative path set and file bytes against the exact-copy inputs, including the invocation policy and images.
Check for executable-bit drift, missing resources and accidental extra modules.
Verify that automatic invocation is disabled where supported and that the standalone workflow works without T3 or sibling skills.
Run `node scripts/ask.mjs validate` with each bundled JSON example from the isolated copy.
This check must not create sessions, start servers, download software or send notifications.

For skills that delegate directly, check runtime ordering, parent and child instruction placement, explicit harness and model selections plus supported effort and speed without default recommendations, reuse of approved choices and nested propagation.
For workflows with child reviewers, check continuity selection before launch, forwarding to nested reviews, both session modes where supported and explicit handling of host restrictions.
Check each definition's own invariants, including these current examples:

- `co-implement` retains parent supervisor sign-off.
- `co-review` requires mutual agreement on the final state.
- `orchestrate` coordinates without technical judgment, preserves opt-in per-task reviewers, approved parallel scheduling, serialized writes and agreement before dependent steps.
  Trace a reviewed task without `co-review` through relayed fixes and finalization, then check the optional installed route separately.
- `delegate-ui` preserves parent-owned prerequisites, one batched handoff, child design autonomy and functional review of the integrated feature.

Run an available Agent Skills validator on every public package and this skill when modified.
If a validator rejects a host-specific frontmatter extension such as `disable-model-invocation`, report the diagnostic and retain the exact source.
Remove temporary copies after completing all isolated checks.
When online, run `npx skills@latest add . --list` from the repository.
Compare both generated and discovered name sets with the inventory and report missing or extra names.
Code checks cannot substitute for distribution checks.

Report the inventory, history and current evidence for each decision, checks performed and limitations.
Leave unresolved coverage, isolation or discovery failures explicitly incomplete.
Commit and push only when explicitly authorized.
