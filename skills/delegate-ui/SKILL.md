---
name: delegate-ui
description: Delegate UI design and presentation in T3 Code when the user requests UI-only delegation or invokes delegate-ui. Keep feature logic and functional verification with the parent.
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
metadata:
  author: Nojan Arman
  github: https://github.com/nOji
  version: "1.0.1"
---

# Implement the feature and delegate its UI

You own delivery, feature logic, data and functional verification, including logic in shared UI files.
One continuous UI worker owns presentation and visual decisions within the user's requirements.

## Child runtime

Use T3 Code for every dispatch, continuation and nested review.

1. **Discover.** Find and call `orchestrator_capabilities` before selecting agents, checking deferred and namespaced tools too.
   Reuse the result and offer only listed provider instances, models, options and runtime modes available for the role.
   If discovery fails or required tools are missing, stop before dispatch and report the blocker.
2. **Check access.** Request `runtimeMode: "full-access"` only when listed, authorized and within the parent's permissions.
   Announce any narrower mode before launch.
3. **Record.** Give each launch or continuation a unique `clientRequestId` and reuse that ID for retries of that request.
   Keep T3 run records without exporting conversations or creating local run directories.
   Wait for all pending work before reporting completion.

### Choose the session before launch

Check host instructions and tool support for the entire assignment, including follow-ups.

| Assignment | Session | Rechecks and finalization |
| --- | --- | --- |
| Delegated implementation | [Subagent](#subagents) only | Resume the same child for corrections, tracking and finalization |
| Fresh review | Review subagent | New subagent every round, without a mode question |
| `co-implement` investigation and review | One dedicated top-level thread | Reuse across tasks and reactivation in this conversation |
| Continuous `co-review` | One [dedicated top-level thread](#dedicated-top-level-threads) | Reuse from round one |
| Other continuous review | Resumable review subagent unless a dedicated thread is explicitly requested | Keep the same reviewer |
| `delegate-ui` | One dedicated top-level thread per assignment | Keep it through finalization |

If implementation follow-ups cannot resume the child, report the limitation before dispatch.
Never request or create a top-level implementation thread.
For other continuous reviews where child follow-ups are forbidden or lose context, resolve dedicated thread authorization before round one.

A top-level thread needs an explicit user request.
Explicit `co-implement` supplies it for one collaborator and continuous `co-review` for one reviewer.
Generic delegation alone cannot authorize a new thread.
Reuse authorization from the prompt, applicable global instructions or approved plan.
Ask only for permission missing on the chosen route, alongside other choices or run approval.
If the route cannot run, explain the restriction and obtain a supported choice before dispatch.
Never silently switch continuity or replace the author.

### Subagents

Choose one action for this round, then wait for its result.

- **Launch.** Call `delegate_task` with a self-contained brief, selected provider instance, model and options in `target`, `mode: "async"` and `interactionMode: "default"`.
   Use `role: "implementation"` or `role: "review"` as appropriate.
   Record `childThreadId` and `taskId`.
- **Resume.** For implementors and resumable reviewers, send only the follow-up to the finished `childThreadId` via `t3_thread_send` with `mode: "queue"` and no `freshContext`.
   Record this round's new `taskId` and `runId`.

1. **Wait.** Follow the returned `next` without polling.
   For a follow-up without `next`, use step 4 of [dedicated top-level threads](#dedicated-top-level-threads) with the original `childThreadId` as `threadId` and the new `runId`.
2. **Verify completion.** After a completion wake-up or completed blocking wait, read `task_status` for this round's `taskId`.
   For `working`, `waiting_for_children`, pending child runs or turns yielded for wake-up, keep waiting for host notifications on the same assignment without polling or sending follow-ups.
   Handle actual questions and approvals separately.
   Success requires `workState: "result_available"`, no pending child runs and a final assignment `summary`.
   A failed task, provider error or missing summary at final completion is a process failure.

Cancel only with `task_cancel` using the active round's `taskId`.

### Dedicated top-level threads

The parent manages the entire exchange by thread and run ID, separate from delegate task IDs.
If you are a subagent launching a separate top-level thread, verify you can stay active until completion or deliver your eventual final report to your parent across wake-ups.
If neither works, return an assignment blocker before launch.
An interim yield cannot serve as your final report.

Use `t3_thread_organize` with the explicit `threadId` of the worker you created.
If snoozing or settling fails or is unavailable, continue without interrupting or relaunching the worker.

1. **Lineage.** Get the parent's `currentThreadId` from `t3_thread_list` and its title from `t3_thread_read` metadata.
   When supported, include `delegatedFrom: { environmentId, threadId, title }` at launch using the parent's `environmentId` from `t3_environment_read` and verified thread metadata.
   Never guess missing lineage.
2. **Launch.** Call `t3_thread_launch` with the brief in `message`, selected `modelSelection: { instanceId, model, options }`, authorized mode and `interactionMode: "default"`.
   Set `title` to `[UI DELEGATE] <parent title>` for the `delegate-ui` worker, `[CO-IMPLEMENT] <parent title>` for a new collaborator or `[REVIEW] <parent title>` for reviewers.
   Append a short task label to distinguish parallel assignments, or use it in place of a missing parent title.
   Set `generateTitle: false` to preserve the prefix.
   When the task is in a linked worktree, including the parent's own, set `workspaceStrategy: { type: "existing_worktree", worktreePath: "<absolute worktree root>" }`.
   Use the default `root` strategy only for the project checkout.
   If T3 cannot bind the required worktree, stop before launch and report the mismatch.
3. **Record and snooze.** Request `notifyOnCompletion: true` at launch when available.
   This wake-up is best effort and covers only the first run.
   Save the returned `threadId`, verbatim `link` and first `runId`.
   Immediately after launch, use `action: "snooze"` with `snoozedUntil` set to an ISO 8601 UTC timestamp 24 hours ahead unless the user specifies another duration.
   If a run ID is missing, recover it only from this request's metadata before waiting.
4. **Wait.** After each launch or follow-up, use `t3_thread_wait` with that exact `threadId` and `runId`.
   Set `untilDelegatedWorkSettled: true` to include the run's delegated and background tasks.
   Never assume this also waits for separate top-level threads launched by that run.
   On timeout with `next`, follow it and end the turn for the wake-up.
   On timeout without `next`, repeat the blocking wait.
   Never poll or treat a timeout, question or approval request as completion.
   If a worker you snoozed needs attention or fails, use `action: "unsnooze"` if still snoozed.
5. **Read once.** Consume the final response once for the recorded `runId` or the wait's explicit `resultRun` for delegated or background work.
   If needed, use `t3_thread_read` to retrieve that result by matching the run ID.
   Ignore duplicate or stale wake-ups.
   Use the thread's verbatim `link` when reporting it.
6. **Continue or cancel.** For the next round send only the follow-up to the same idle top-level `threadId` using `t3_thread_send` with `mode: "queue"` and no `freshContext`.
   If your follow-up wakes a snoozed worker, snooze it again unless the user intervened or the thread needs attention.
   Record the returned `runId` and repeat the wait and result steps.
   On cancellation, interrupt only the owned active run with `t3_thread_interrupt` by `threadId` and `runId`.
7. **Settle.** Once the worker's final response is recorded and its role is complete, call `t3_thread_organize` with `action: "settle"` and its `threadId`.
   Keep the thread open across rounds and while that worker has pending work, approvals, decisions, fixes or finalization.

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

Retain the UI session ID.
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

Batch updated prerequisites and functional findings in one follow-up to the same session with unchanged settings.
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

### 3. Minimal prompts and explicit skills

Send prompts directly without prompt files.
Include the task, named task documents and only missing context such as scope, reviewer assignment, approved settings, access, ownership and coordination limits.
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
- Forward review mode, reviewer settings, access and thread authorization within the assignment's scope.
  Preserve authorization for one continuous `co-review` thread.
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
