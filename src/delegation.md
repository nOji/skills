# Delegation rules

Use the [child runtime](#child-runtime) for every assignment, continuation and nested review.
Each dispatcher owns selection, verification and records for its direct children.

## 1. Select children

After discovery, retain errors and briefly explain unavailable providers.
Catalog access and authentication cannot establish execution quota or model access.

1. Resolve the provider instance, model and, where supported, effort and speed from explicit choices in the request, approved orchestration plan or applicable global instructions.
   Task-specific choices override standing preferences.
2. Ask only for gaps and wait before launch.
   Show display names on one line per provider instance, shortlisting large model families.
   Never recommend defaults, infer choices from saved settings or switch independently.
   If delegated, return gaps to the coordinator instead of waiting for interactive input.
3. Verify the selections for your direct children.
   At dispatch use the agreed settings and report any substitution revealed by runtime metadata.

## 2. Preserve normal capabilities

- **Access.** Carry authorized full host access through every round and nested review without asking again, including access to local services, Docker and networking.
  Honor user restrictions and enforced host or organization policy.
- **Checkout.** Resolve the task directory before dispatch.
  Use the parent's checkout unless the user assigned another.
  Launch and resume in the assigned linked worktree, giving its absolute path and worktree instruction in every prompt.
  Require recursive forwarding until the user assigns another worktree.
- **Session.** Preserve normal identity, environment, login, configuration, system prompt, memory, context, compaction, session persistence, skills, plugins and integrations unless explicitly overridden.
  Never promise unavailable integrations or assume another product's settings or the parent's desktop tools carry over.
- **Mode.** Keep implementors and reviewers in normal agent mode with verification tools.
  Give reviewers explicit no-repair instructions and keep them out of plan mode.

## 3. Minimal prompts and explicit skills

Send prompts directly without prompt files.
Include the task, named task documents and only missing context such as scope, reviewer assignment, approved settings, access, ownership and coordination limits.
Request extra report fields only when needed and otherwise absent.
Rely on normal discovery of base prompts, global and project instructions and conventions.
Omit copies, summaries and reminders unless explicitly requested.

**Ordinary assignments** must work without installed skills.
**Embedded workflows** travel intact inside the initial implementation prompt.
The implementor owns discovery, loading, reviewer settings, launches, recovery and completion for those workflows.

### Skills and reviewers you dispatch directly

- Start an explicitly delegated skill prompt with its registered command, including any plugin namespace.
  For an approved GitHub workflow, pass its literal prompt and pinned URL.
- Before offering an installed skill, verify that the selected provider can invoke its enabled entrypoint in this workspace.
  Parent visibility or a file on disk alone proves too little.
  Report loading failures and use an alternative only where the workflow authorizes one.
  Never install, enable or disguise an unavailable skill.
- Forward review mode, reviewer settings, access and thread authorization within the assignment's scope.
  Preserve authorization for one continuous `co-review` thread.
  Invocation alone grants no other permissions.

## 4. Run records and ownership

Keep separate runtime records and baselines per task and round, including nested work at its own dispatcher.
Read only a finished round's final response or bounded failure diagnostics, never streamed transcripts.

Before implementation and each review round, capture a restorable content baseline without dumping source into parent context.

- Separate staged and unstaged changes.
  Compare an unborn repository's index against the empty tree.
- Record untracked paths, types and SHA-256 content hashes in a NUL-safe manifest.
  Retain the actual content for restoration.

Preserve pre-existing and concurrent work.
Serialize all shared-index operations.
Stage, revert or commit only proven task-owned deltas, never broad selections like `git add .` or `git add -A`.

## 5. Failure and recovery

Keep approved settings, permissions, workspace, completed work, ledgers and resumable sessions.
Use only assignment IDs recovered from its own T3 records.
Report an unrecoverable ID as a blocker without guessing or starting a replacement.
Cancel only the verified task or run by exact ID.

Separate process failure (failure, cancellation, missing final response or required terminal result) from blockers, questions or incomplete work in a successful report.
Keep a bounded round diagnostic alongside useful reports.

- Correct accidental access restrictions to the already-authorized settings and continue without asking again.
- Allow one short delayed retry for transient capacity failures.
- Never retry in a loop for quota, authentication, policy or repeated capacity failures.
  Respect host denials and security controls.

In orchestration, stop new launches and settle active work before presenting blockers.
Report the actual blocker and progress.
Offer another available provider before offering to take over yourself.
Wait for authorization to change provider or role.
A provider change requires a fresh brief and explicit approval to start a new session.
