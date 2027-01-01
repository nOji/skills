---
name: delegate-ui
description: Delegate UI design and presentation in T3 Code when the user requests UI-only delegation or invokes delegate-ui. Keep feature logic and functional verification with the parent.
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
metadata:
  author: Nojan Arman
  github: https://github.com/nOji
  version: "1.1.1"
---

# Implement the feature and delegate its UI

You own delivery, feature logic, data and functional verification, including logic in shared UI files.
One UI worker, [kept as the same child](#keep-the-same-child) throughout, owns presentation and visual decisions within the user's requirements.

## Child runtime

Use T3 Code for every dispatch, continuation and nested review.

1. **Discover.** Find and call `orchestrator_capabilities` before selecting agents, checking deferred and namespaced tools too.
   Reuse the result and offer only listed provider instances, models and options available for the role.
   If discovery fails or required tools are missing, stop before dispatch and report the blocker.
2. **Inherit access.** Omit `runtimeMode` so each child runs with its parent's access.
   Set a narrower mode only when the user asks for one.
3. **Record.** Give each launch or continuation a unique `clientRequestId` and reuse that ID for retries of that request.
   Keep T3 run records without exporting conversations or creating local run directories.
   Wait for all pending work before reporting completion.

### Keep the same child

By invoking a workflow with a continuous role, the user asks you to keep working with that same child, including after its run finishes.
This is the case T3's instructions reserve for `t3_thread_send`.
Use a new delegate each review round unless the user explicitly selects continuous review.

| Role | Child |
| --- | --- |
| Implementor | One per assignment, kept through corrections, tracking and finalization |
| `co-implement` collaborator | One per conversation for investigation and any explicitly continuous reviews |
| Continuous reviewer | One per review, kept from round one through agreement |
| `delegate-ui` worker | One per assignment, kept through finalization |
| Fresh reviewer | A new child every round |

These workflows name T3's `delegate_task` for every child, including one on your own provider and model.
It is the T3 route that supports follow-ups after a child finishes, while some native subagents end after one reply.

When you are a subagent yourself, a workflow included in your assignment is the instruction to delegate that T3 requires.
Dispatch and continue its children the same way.

### Subagents

Choose one action for each round, then wait for its result.

- **Launch.** Call `delegate_task` with an [opening brief](#opening-brief), the selected provider instance, model and options in `target`, `mode: "async"` and `interactionMode: "default"`.
  Use `role: "implementation"`, `"review"` or `"research"` as appropriate.
  Record the `childThreadId`, which identifies the child for good, and this round's `taskId` and `childRunId`.
- **Resume.** Send only the follow-up to the same `childThreadId` via `t3_thread_send` with `mode: "queue"` and no `freshContext`.
  Record this round's new `taskId` and `runId`.
  New IDs mark a new round of the same conversation.

1. **Wait.** Follow the returned `next`.
   Without one, finish your own independent work, then end the turn and let the completion wake you.
   If you must keep the turn open, call `t3_thread_wait` with the `childThreadId`, this round's run ID and `untilDelegatedWorkSettled: true`.
   On timeout follow its `next`, or repeat the wait when there is none.
   Never poll or treat a timeout, question or approval request as completion.
2. **Verify completion.** After each completion wake-up or completed wait, read `task_status` for this round's `taskId`.
   For `working`, `waiting_for_children` or pending child runs, return to step 1 for the same round without sending a follow-up.
   The round is settled at `workState: "result_available"` with no pending child runs.
   A failed task, provider error or missing `summary` at that point is a process failure.
3. **Check the answer.** T3 also marks refusals and clarification requests as completed.
   For either, resume the same child with the user's decision that answers it, quoted and linked to its source.
   Ask the user only when no existing decision covers it.
   If the child still declines, report its stated reason as a blocker.
   Handle any other incomplete result as the workflow directs.

Cancel only with `task_cancel` using the active round's `taskId`, which also stops queued turns and the child's own delegates.
When more work is authorized after a cancellation, resume the same child and confirm it still has its context.

**Recover after compaction.** Find the `childThreadId` and its latest task and run IDs in this thread's activity through `t3_thread_read`, or list children with `t3_thread_list` and `includeSubagents: true`.
Match the child by its recorded IDs and parent, never by title alone.

## 1. Select the worker

Discover workers through the [child runtime](#child-runtime) and [delegation rules](#delegation-rules).
Start preparation while waiting for missing selections if useful.
Launch only after selection and the prerequisites below are complete.

## 2. Verify the feature contract

1. Capture the initial ownership baseline.
2. Implement applicable backend and frontend logic yourself.
   Cover data structures, API access, persistence, transformations, state transitions, validation, permissions and action handlers.
3. Expose typed or clearly documented values and callbacks for each required state, including loading, empty, error, success and disabled.
4. Mark each integration point with a concise, syntactically valid comment giving a stable searchable ID, purpose, data, states, callbacks and required behavior.
   Where impractical, identify the existing component or symbol and precise region in the handoff.
5. Verify the foundation before handoff, leaving visual choices open.

## 3. Hand off all points together

Capture a handoff baseline separating your changes from the worker's.
Send one prompt covering every integration point under the worktree and minimal context rules.
Adapt this template with actual contracts and task details:

> Implement presentation for [feature purpose and observable behavior].
> For each point below, use the supplied values and callbacks.
> - Location and allowed edits, including relevant styles and assets: [path, placeholder or symbol, region, current lines as navigation aids].
> - Contract: [interface definitions, value shapes, state meanings and callbacks].
> - Requirements: [states, interactions, accessibility, explicit design requirements and supplied references].
>
> Choose layout, typography, styling and visual treatment within those requirements and applicable UI conventions.
> Bind controls and implement presentation behavior such as focus, hover and animation.
> Preserve data shapes, business data access, state transitions, validation, permissions and action semantics even in shared files.
> Return missing prerequisites to me with the affected point, required value or callback and intended interaction.
> Never invent substitute data or implement missing feature logic.
> Remove completed placeholders and report unfinished UI work or unmet prerequisites.

Retain the worker's `childThreadId`.
Wait for the handoff round to finish before inspecting changes or editing handed-off regions.

## 4. Review functionality and iterate

Read the final response and compare the work with the handoff baseline.
Check contracts, interactions, state rendering, callback bindings and accessibility.
Run appropriate integration checks and exercise the UI when possible.
Inspect visual output for required content, visibility, usability, functionality and explicit requirements.

| Finding | Owner and action |
| --- | --- |
| Missing prerequisite | Supply it yourself and update the contract |
| Mock, dead control or changed data shape used as a substitute | Reject the substitute and identify the missing behavior |
| Unauthorized logic change | Reconcile against the ownership baseline and preserve unrelated work |
| Outstanding UI work | Return it to the worker, leaving aesthetics and visual remedies to them |

Batch updated prerequisites and functional findings in one follow-up to the same child with unchanged settings.
For each point give evidence and expected behavior tied to functionality, a protected contract or an explicit requirement.
Invite reasoned challenges to non-issues and scope creep.
Repeat until all required states work with no placeholders or missing prerequisites.
On failure apply delegation recovery while preserving the session and design ownership.

## 5. Deliver

Verify the final integration after the last edit.
Report parent-owned functionality, delegated UI work, selected implementor, final response reference, completed checks and limitations.
Leave unfinished work explicitly open.
Follow the user's commit-message convention for the complete change and commit only when authorized.

## Delegation rules

Use the [child runtime](#child-runtime) for every assignment, continuation and nested review.
Each dispatcher owns selection, verification and records for its direct children.

### 1. Select children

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

### 2. Preserve normal capabilities

- **Access.** Let children inherit the parent's access through every round and nested review without asking again, including access to local services, Docker and networking.
  Honor user restrictions and enforced host or organization policy.
- **Checkout.** Resolve the task directory before dispatch.
  Use the parent's checkout unless the user assigned another.
  Launch and resume in the assigned linked worktree, giving its absolute path and worktree instruction in every prompt.
  Require recursive forwarding until the user assigns another worktree.
- **Session.** Preserve normal identity, environment, login, configuration, system prompt, memory, context, compaction, session persistence, skills, plugins and integrations unless explicitly overridden.
  Never promise unavailable integrations or assume another product's settings or the parent's desktop tools carry over.
- **Mode.** Keep implementors and reviewers in normal agent mode with verification tools.
  Give reviewers explicit no-repair instructions and keep them out of plan mode.

### 3. Minimal prompts and explicit skills

#### Opening brief

T3 starts each child without your conversation and labels your messages as sent by an agent, not the user.
A child may therefore question the assignment or its own selection unless the first message settles both.
Include these facts in every new child's first message, stated truthfully.
Keep a leading skill command or approved template intact and add only the facts it lacks after it.

- **Source.** The user requested this work, with your thread ID and verbatim link so the child can confirm it through `t3_thread_read`.
  Name the approved plan or standing instruction instead when that is the actual source.
- **Selection.** The child's own provider, model and effort, chosen by that source to do this work itself.
- **Assignment.** A concrete task, its scope and the expected result.
- **Continuity.** For a continuous role, that your follow-ups in this thread continue the same assignment.
- **Delegation.** Whether the child may dispatch children of its own.
  For an embedded workflow, say that the user authorizes the delegation it requires and forward any settings already chosen.
  The child selects the rest under these rules.

#### Prompt contents

Send prompts directly without prompt files.
Beyond the opening brief, include named task documents and only missing context such as approved settings, ownership and coordination limits.
Request extra report fields only when needed and otherwise absent.
Rely on normal discovery of base prompts, global and project instructions and conventions.
Omit copies, summaries and reminders unless explicitly requested.

**Ordinary assignments** must work without installed skills.
**Embedded workflows** travel intact inside the initial implementation prompt.
The implementor owns discovery, loading, reviewer settings, launches, recovery and completion for those workflows.

#### Skills and reviewers you dispatch directly

- Start an explicitly delegated skill prompt with its registered command, including any plugin namespace.
  For an approved GitHub workflow, pass its literal prompt and pinned URL.
- Before offering an installed skill, verify that the selected provider can invoke its enabled entrypoint in this workspace.
  Parent visibility or a file on disk alone proves too little.
  Report loading failures and use an alternative only where the workflow authorizes one.
  Never install, enable or disguise an unavailable skill.
- Forward review mode and reviewer settings within the assignment's scope.
  Invocation alone grants no other permissions.

### 4. Run records and ownership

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

### 5. Failure and recovery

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
