---
name: delegate-ui
description: Delegate visual design and presentation to a T3 Code agent while owning feature logic, data and functional verification. Use when the user requests UI-only delegation or invokes delegate-ui.
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
---

# Implement the feature and delegate its UI

You own delivery, feature logic, data and functional review.
Keep one UI worker in a continuous session for presentation and visual design within the user's requirements.

## Child runtime

Delegation requires T3 Code.
Find and call `orchestrator_capabilities` before selecting agents, including deferred or namespaced tools.
Reuse the result and offer only available provider instances, models, options and runtime modes for the requested role.
Use T3 tools for all launches, continuations and nested reviews.
If discovery fails or a required tool is unavailable, report the blocker before dispatch.

Request `runtimeMode: "full-access"` only when listed, authorized and within the parent's permissions.
Otherwise report the narrower mode before launch.
Give each launch or continuation a unique `clientRequestId` stable across retries.
Use T3's run records without exporting conversations or creating local run directories.
Wait for all pending work before reporting completion.

### Choose the session before launch

- **Fresh** starts a new review subagent for every round, including rechecks.
- **Continuous** uses one dedicated top-level thread per assignment from the first round through finalization.
  Use this for implementors, UI workers and reviewers selected for continuous review.

Check host instructions and tool availability before offering either route.
Offer continuous review only when the host permits user-requested top-level threads and you can wait for each round.
Never resume a review subagent when a fresh delegate is required.
If both review routes are available and continuity is unresolved, ask "Should I create one T3 review thread for all rounds or use a fresh subagent each round?"
Creating a top-level thread requires an explicit user request.
Reuse authorization from the prompt, applicable global instructions or approved plan.
Ask for any missing thread permission alongside the other choices or run approval.
A generic delegation request alone does not authorize a new thread.
If a route is unavailable, explain the conflict and obtain a supported choice before dispatch.
Never silently change continuity or replace an author.

### Fresh subagents

For each T3 delegate, call `delegate_task` with the selected provider instance, model and options in `target`, `mode: "async"`, the appropriate `role` and a self-contained minimal brief.
Record its `childThreadId` and `taskId`.
Follow the returned `next` instruction and await completion without polling.
Once settled, read the final `summary` from `task_status` by `taskId`.
Treat a failed task, provider error in the summary or missing final summary as process failure.
Cancel with `task_cancel` by `taskId`.
Never send a review follow-up to a delegate's `childThreadId`.

### Continuous threads

The parent owns launch, follow-ups, waiting and cancellation for the entire exchange.
Use thread and run IDs for these operations, keeping them separate from delegate task IDs.
Use `t3_thread_organize` where supported, always passing the explicit `threadId` of the top-level worker you created.
If snoozing or settling is unavailable or fails, continue the workflow without relaunching or interrupting the worker.

1. Get the parent's `currentThreadId` from `t3_thread_list` and its title from `t3_thread_read` metadata.
   When supported, include `delegatedFrom: { environmentId, threadId, title }` at launch using the parent's `environmentId` from `t3_environment_read` and verified thread metadata.
   Never guess missing lineage.
2. Call `t3_thread_launch` with the brief in `message`, selected `modelSelection: { instanceId, model, options }`, authorized mode and `interactionMode: "default"`.
   Set `title` to `[UI DELEGATE] <parent title>` for the `delegate-ui` worker, `[REVIEW] <parent title>` for reviewers and `[IMPLEMENT] <parent title>` for other implementors.
   Append a short task label to distinguish parallel assignments, or use it in place of a missing parent title.
   Set `generateTitle: false` to preserve the prefix.
   When the task is in a linked worktree, including the parent's own, set `workspaceStrategy: { type: "existing_worktree", worktreePath: "<absolute worktree root>" }`.
   Use the default `root` strategy only for the project checkout.
   If T3 cannot bind the required worktree, stop before launch and report the mismatch.
3. Request `notifyOnCompletion: true` at launch when available.
   This wake-up is best effort and covers only the first run.
   Save the returned `threadId`, verbatim `link` and first `runId`.
   Immediately after launch, use `action: "snooze"` with `snoozedUntil` set to an ISO 8601 UTC timestamp 24 hours ahead unless the user specifies another duration.
   If a run ID is missing, recover it only from this request's metadata before waiting.
4. After each launch or follow-up, use `t3_thread_wait` with that exact `threadId` and `runId`.
   Set `untilDelegatedWorkSettled: true` to include the run's delegated and background tasks.
   Never assume this also waits for separate top-level threads launched by that run.
   On timeout with `next`, follow it and end the turn for the wake-up.
   On timeout without `next`, repeat the blocking wait.
   Never poll or treat a timeout, question or approval request as completion.
   If a worker you snoozed needs attention or fails, use `action: "unsnooze"` if still snoozed.
5. Consume the final response once for the recorded `runId` or the wait's explicit `resultRun` for delegated or background work.
   If needed, use `t3_thread_read` to retrieve that result by matching the run ID.
   Ignore duplicate or stale wake-ups.
   Use the thread's verbatim `link` when reporting it.
6. For the next round send only the follow-up to the same idle top-level `threadId` using `t3_thread_send` with `mode: "queue"` and no `freshContext`.
   If your follow-up wakes a snoozed worker, snooze it again unless the user intervened or the thread needs attention.
   Record the returned `runId` and repeat the wait and result steps.
   On cancellation, interrupt only the owned active run with `t3_thread_interrupt` by `threadId` and `runId`.
7. Once the worker's final response is recorded and its role is complete, call `t3_thread_organize` with `action: "settle"` and its `threadId`.
   Keep the thread open across rounds and while that worker has pending work, approvals, decisions, fixes or finalization.

## 1. Select the UI worker

Use the [child runtime](#child-runtime) to discover workers under the [delegation rules](#delegation-rules).
You may prepare the feature while awaiting missing selections.
Complete selection and prerequisites before launching.

## 2. Prepare the functional foundation

Capture the initial ownership baseline before implementation.
Implement backend and frontend logic yourself, including data structures, API access, persistence, transformations, state transitions, validation, permissions and action handlers as applicable.
This responsibility extends into shared UI files.
Expose typed or clearly documented values and callbacks for all required states, including loading, empty, error, success and disabled conditions.
Verify the foundation before handoff.

Mark integration points with concise, syntactically valid comments containing stable searchable identifiers, purpose, data, states, callbacks and required behavior.
Where comments are impractical, identify the existing component or symbol and precise region in the handoff.
Leave visual decisions open.

## 3. Batch the UI handoff

Capture a handoff baseline distinguishing your work from the child's.
Send one consolidated prompt for all integration points, using the delegation rules for worktrees and minimal context.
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

Read the final response and compare changes with the handoff baseline.
Check contracts, interactions, state rendering, callback bindings and accessibility.
Run appropriate integration checks and exercise the UI when possible.
Inspect visual output for required content, visibility, usability, functionality and explicit requirements.
Leave aesthetics and visual remedies to the child.

Supply missing prerequisites yourself and update the contract.
Reject mocks, dead controls and altered data shapes as substitutes.
Reconcile unauthorized logic changes against the ownership baseline, preserving unrelated work.
Return only outstanding UI work to the child.

Batch prerequisites and functional findings into one follow-up to the same session with unchanged settings.
Identify each affected point, expected behavior and evidence.
Tie every requested correction to intended functionality, a protected contract or an explicit user requirement.
Invite reasoned pushback against non-issues and scope creep.
Repeat until the integrated feature works across required states with no placeholders or missing prerequisites.
Apply delegation recovery rules on failure, preserving the session and design ownership.

## 5. Deliver

Verify the final integration after the last edit.
Report parent-owned functionality, delegated UI work, selected implementor, final response reference, completed checks and limitations.
Leave unfinished work explicitly open.
Follow the user's commit-message convention for the complete change and commit only when authorized.

## Delegation rules

Follow the [child runtime](#child-runtime) for every assignment, including continuations and nested reviews.

### 1. Select children

Retain discovery errors and briefly explain unavailable providers.
Authentication and catalog access cannot establish execution quota or model access.

Require explicit provider instance and model selections plus effort and speed wherever supported.
Reuse explicit choices in the user's prompt, approved orchestration plan or applicable global agent instructions.
Task-specific choices take precedence over standing preferences.
Ask only for missing choices and wait before launch.
Use a compact menu with display names, one line per provider instance, shortlisting large model families.
Never recommend defaults, infer choices from saved settings or switch selections independently.
If delegated, return missing decisions to the coordinator instead of waiting for interactive input.
Report any model substitution revealed by runtime metadata.

### 2. Preserve normal capabilities

Carry authorized full host access through all rounds and nested reviews, including local services, Docker and networking, without repeated approval questions.
Honor user restrictions and enforced host or organization policy.

Resolve the actual task directory before delegation, using the parent's checkout unless the user assigned another.
For a linked Git worktree, launch and resume there and include its absolute path and worktree instruction in every child prompt.
Require children to forward that path and instruction recursively unless the user assigns another worktree.

Preserve each child's normal identity, environment, login, configuration, system prompt, memory, context, compaction, session persistence, skills, plugins and integrations unless explicitly overridden.
Never promise unavailable integrations or assume the child inherits another product's settings or the parent's desktop tools.
Keep implementors and reviewers in normal agent mode with verification tools available.
Give reviewers explicit no-repair instructions and keep them out of plan mode.

### 3. Minimal prompts and explicit skills

Pass the user's task, any named task document and only missing execution context such as scope, reviewer assignment, approved settings, access, ownership and coordination limits.
Ask for extra report fields only when needed and otherwise absent.
Rely on normal instruction discovery.
Unless explicitly asked, never copy, summarize or add reminders about inherited base prompts, global or project instructions or conventions.

Ordinary assignments must work without installed skills.
For an explicitly delegated skill, begin the prompt with its registered command, including any plugin namespace.
For an approved GitHub workflow, pass its literal prompt and pinned URL.
For an installed skill, verify the selected provider can invoke the enabled entrypoint in this workspace before offering it.
Parent visibility or file existence alone is insufficient.
On loading failure, report it and use the workflow's embedded alternative.
Never install, enable or disguise an unavailable skill.
Forward approved reviewer settings, continuity, thread creation requests and access as user decisions.
Invocation alone grants no permissions.

### 4. Run records and ownership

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

### 5. Failure and recovery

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
