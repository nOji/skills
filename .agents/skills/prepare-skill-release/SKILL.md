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
Never rewrite, reformat, compose, inject modules or add delegation rules or the review protocol, even during forced regeneration.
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
| Delegates to agents in T3 Code or uses the shared delegation rules | Embed `src/child-runtime.md` and `src/delegation.md` in the entrypoint |
| Uses the shared review protocol | Embed `src/review-protocol.md` and include its runtime and delegation dependencies |
| Uses independent review rules | Preserve those rules without adding shared review solely because review occurs |

Embed each required module exactly once per entrypoint, preserving complete meaning, coherent headings and local anchors.
Keep local resources independent of sibling installation paths and symlinks.
Preserve declared GitHub workflows and their relative companion lookups without requiring local copies.
If a required behavior cannot be packaged from canonical inputs, report the gap and leave that release incomplete.

Place T3 capability discovery before agent selection and launch.
Use only T3 delegation and run records.
Treat obsolete launch instructions or undeclared companion files as structural drift.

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

## 4. Version each skill independently

Compare each intended standalone package with its last released version in Git, including changes inherited from shared modules, invocation policy and bundled resources.
Use the latest committed distribution as the baseline when releases are untagged.
Start new and previously unversioned skills at `"1.0.0"`.
For versioned skills, choose one bump for the highest impact across all changes since that baseline.

- Default to **minor** for new capabilities or compatible workflow changes.
- Use **patch** for fixes or clarifications that preserve the intended workflow.
- Use **major** for incompatible changes to invocation, requirements or expected results.

Keep the released version for unchanged skills, formatting or attribution edits alone, and equivalent regeneration, even when a file needs recopying.
Derive the target from the baseline each time so repeated preparation of the same changes never compounds bumps.
Write the target as a quoted semantic version in the canonical definition's `metadata.version` before copying or composing.
Treat differences in frontmatter values as drift and preserve all canonical metadata in the output.
Do not modify other canonical content during preparation without separate authorization.

## 5. Generate

Apply the exact-copy or composition rules above under each affected canonical name.
Use existing output for continuity only in composed packages, with canonical sources authoritative.
Preserve command examples, permissions, prompt boundaries, ownership and completion rules.
Keep only the files specified by each package's composition.
Remove stale outputs, redundant modules, source commentary, temporary files and symlinks after confirming ownership through Git status and history.
Preserve unrelated work.

## 6. Validate and report

For **every** package, including unchanged ones, copy just its directory to a clean temporary location outside the checkout without following symlinks.
Assess that copy with no repository files, sibling skills or globally installed skills assumed.
Check identity, exact companion copies, module completeness and uniqueness, local links and anchors.
Verify that each package's metadata matches its definition and report each initial version or version change with its reason.
For composed packages verify that delegation stops if the required T3 tools are unavailable.
Reject symlinks and local package references escaping the directory.
Check declared remote workflow links separately from packaged files.
Trace each workflow from entry through completion, including failure recovery and fallbacks.
For each delegated role verify that the standalone route supplies all necessary instructions in the prompt without assuming the child has any skill installed.
Perform this inspection without launching children.

For `plan-ahead`, verify the exact definition, `references/final-response.md` and invocation policy.
Trace project overrides, standalone plan authoring, pinned GitHub workflows and the T3 handoff.
Model suggestions in the planner remain editable until the owner selects them.

For `ask-out`, compare the complete relative path set and file bytes against the exact-copy inputs, including the invocation policy and images.
Check for executable-bit drift, missing resources and accidental extra modules.
Verify that automatic invocation is disabled where supported and that the standalone workflow works without T3 or sibling skills.
Run `node scripts/ask.mjs validate` with each bundled JSON example from the isolated copy.
This check must not create sessions, start servers, download software or send notifications.

For skills that delegate directly, check T3 discovery, parent and child instruction placement, explicit provider and model selections plus supported effort and speed without default recommendations, reuse of approved choices and nested propagation.
For workflows with child reviewers, check continuity selection before launch, forwarding to nested reviews, both continuity modes and follow-ups to the same `childThreadId`.
Check each definition's own invariants, including these current examples:

- `co-implement` requires explicit activation, parent authorship and mutual agreement with the reviewer.
  Verify that the investigation collaborator persists across turns and reviews use fresh subagents each round unless continuous review is explicit.
  Trace dispatch before independent investigation, mechanical edits straight to review, answer-only turns, mid-task steering, stop and reuse after reactivation.
- `co-review` requires mutual agreement on the final state.
- `orchestrate` uses one implementation subagent per task through finalization, preserves approved parallel scheduling and serialized writes, and leaves technical judgment to participants.
  Trace a coordinator-managed review through relayed fixes and agreement before dependent steps.
  Separately trace an assignment containing `co-review` through a single initial dispatch and ordinary task completion without coordinator review activity.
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
