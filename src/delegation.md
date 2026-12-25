# Delegation rules

Follow the [child runtime](#child-runtime) for every assignment, including continuations and nested reviews.

## 1. Select children

Retain discovery errors and briefly explain unavailable providers.
Authentication and catalog access cannot establish execution quota or model access.

Select and verify only children you dispatch yourself.
Require explicit provider instance and model selections plus effort and speed wherever supported.
Reuse explicit choices in the user's prompt, approved orchestration plan or applicable global agent instructions.
Task-specific choices take precedence over standing preferences.
Ask only for missing choices and wait before launch.
Use a compact menu with display names, one line per provider instance, shortlisting large model families.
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

Ordinary assignments must work without installed skills.
Pass instructions embedded in the user's implementation prompt intact as part of the initial assignment.
The implementor handles any embedded workflow, including discovery, skill loading, reviewer settings, launches, recovery and completion.
The following invocation and forwarding rules apply only to skills and reviewers you dispatch directly.

For an explicitly delegated skill, begin the prompt with its registered command, including any plugin namespace.
For an approved GitHub workflow, pass its literal prompt and pinned URL.
For an installed skill, verify the selected provider can invoke the enabled entrypoint in this workspace before offering it.
Parent visibility or file existence alone is insufficient.
On loading failure, report it and use an alternative only when the workflow authorizes one.
Never install, enable or disguise an unavailable skill.
Forward the review mode, reviewer settings, access and thread authorization for the specific assignment without expanding their scope.
Preserve the [child runtime](#child-runtime) authorization for one continuous `co-review` thread.
Skill invocation alone grants no other permissions.

## 4. Run records and ownership

Keep separate runtime records and baselines for tasks and rounds you manage directly.
Each child owns those records for its own nested work.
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

## 5. Failure and recovery

Keep the approved settings, permissions and workspace across rounds.
Use only identifiers from the assignment's own T3 records.
If an ID cannot be recovered, report the blocker without guessing or starting a replacement session.

Treat failure, cancellation or a missing final response or required terminal result as process failure.
Inspect successful reports for task-level blockers, incomplete work or questions separately.
Keep a bounded round diagnostic in the runtime record without overwriting useful reports.

- Correct accidental access restrictions to the already-authorized settings and continue without asking again.
- Allow one short delayed retry for transient capacity failures.
- Never retry in a loop for quota, authentication, policy or repeated capacity failures.
  Respect host denials and security controls.

In every workflow, preserve completed work, ledgers and resumable sessions.
Report the actual blocker and progress.
Offer another available provider before offering to take over yourself.
Wait for authorization to change provider or role.
A provider change requires a fresh brief and explicit approval to start a new session.
Cancel only the verified T3 task or run by its exact identifier.

In orchestration, stop new launches and settle active work before presenting blockers.
