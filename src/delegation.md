# Delegation rules

Apply these rules across both [child runtime](#child-runtime) options, including continuations and nested delegation.

## 1. Select children

Retain discovery errors and briefly explain unavailable harnesses.
Authentication and catalog access cannot establish execution quota or model access.

Require explicit harness and model selections plus effort and speed wherever supported.
Reuse explicit choices in the user's prompt, approved orchestration plan or applicable global agent instructions.
Task-specific choices take precedence over standing preferences.
Ask only for missing choices and wait before launch.
Use a compact menu with display names, one line per harness, shortlisting large model families.
Never recommend defaults, infer choices from saved settings or switch selections independently.
If delegated, return missing decisions to the coordinator instead of waiting for interactive input.
Report any model substitution revealed by runtime metadata.

## 2. Preserve normal capabilities

Carry authorized full host access through all rounds and nested reviews, including local services, Docker and networking, without repeated approval questions.
Honor user restrictions and enforced host or organization policy.

Resolve the actual task directory before delegation, using the parent's checkout unless the user assigned another.
For a linked Git worktree, launch and resume there and include its absolute path and worktree instruction in every child prompt.
Require children to forward that path and instruction recursively unless the user assigns another worktree.

Preserve each child's normal identity, environment, login, configuration, system prompt, memory, context, compaction, session persistence, skills, plugins and integrations unless explicitly overridden.
Never promise unavailable integrations or assume the child inherits another product's settings or the parent's desktop tools.
Keep implementors and reviewers in normal agent mode with verification tools available.
Give reviewers explicit no-repair instructions and keep them out of plan mode.

## 3. Minimal prompts and explicit skills

Pass the user's task, any named task document and only missing execution context such as scope, reviewer assignment, approved settings, access, ownership and coordination limits.
Ask for extra report fields only when needed and otherwise absent.
Rely on normal instruction discovery.
Unless explicitly asked, never copy, summarize or add reminders about inherited base prompts, global or project instructions or conventions.

These invocation rules apply only when the workflow explicitly delegates a skill.
Ordinary child prompts must be usable without any installed skill.
When invoking a skill, begin the child's user prompt with its registered command, including any plugin namespace.
Keep the invocation in prompt text, never a shell command or model flag.

| Child | Example invocation | Discovery locations |
| --- | --- | --- |
| [Codex](https://learn.chatgpt.com/docs/build-skills) | `$co-review` or `[$co-review](/absolute/skills/co-review/SKILL.md)` | Ancestor `.agents/skills/`, `~/.agents/skills/`, configured plugins |
| [Claude Code](https://code.claude.com/docs/en/headless) | `/co-review <task and supplied choices>` | Applicable `.claude/skills/`, `~/.claude/skills/`, installed plugins |

Before offering this route, use existing listings then check relevant locations, symlinks and configuration.
Verify the actual child version can invoke the enabled entrypoint in this workspace.
Parent visibility or file existence alone is insufficient.
On loading failure, report it and use the workflow's embedded alternative.
Never install, enable or disguise an unavailable skill.
Forward approved reviewer settings, continuity, thread creation requests and access as user decisions.
Invocation alone grants no permissions.

## 4. Run records and ownership

Keep separate runtime records for each task, role, round and nested review.
Pass prompts directly without prompt files.
Once a round finishes, read only its final response or bounded failure diagnostics, never streamed transcripts.

Capture content baselines before implementation and each reviewer round without dumping source into parent context.
Keep staged and unstaged changes separate, comparing an unborn repository's index against the empty tree.
Record untracked paths, types and SHA-256 content hashes in a NUL-safe manifest.
Retain the content needed for restoration because hashes cannot recover modified untracked files.

Preserve pre-existing and concurrent work.
Stage, revert or commit only proven task-owned deltas.
Never stage broadly with commands like `git add .` or `git add -A`.
Serialize all shared-index operations.

## 5. Sessions and continuations

Record the exact runtime session identifier for each task and role.
Never replace it, infer it from recency or use the parent's identifier.
Report an unrecoverable ID if this task's own metadata cannot establish it.

Retain the selected settings, permissions and workspace across rounds.
Follow the workflow's session choice.
Continue (resume) the recorded conversation to retain context.
When the workflow or the user's continuity choice calls for a fresh session, start a new conversation with the same settings, a self-contained brief and no prior context.

## 6. Failure and recovery

Treat failure, cancellation or a missing final response or required terminal result as process failure.
Inspect successful reports for task-level blockers, incomplete work or questions separately.
Keep a bounded round diagnostic in the runtime record without overwriting useful reports.

- Correct accidental access restrictions to the already-authorized settings and continue without asking again.
- Retry premature parent termination once through the proper managed facility.
- Allow one short delayed retry for transient capacity failures.
- Never retry in a loop for quota, authentication, policy or repeated capacity failures.
  Respect host denials and security controls.

In every workflow, preserve completed work, ledgers and resumable sessions.
Report the actual blocker and progress.
Offer another available harness before offering to take over yourself.
Wait for authorization to change harness or role.
A new harness needs a fresh brief because session IDs are not portable.
Cancel only the verified task, run or process by its exact identifier, never by broad process name.

In orchestration, stop new launches and settle active work before presenting blockers.
