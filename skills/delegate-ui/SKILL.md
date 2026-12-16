---
name: delegate-ui
description: Implement a complete feature as the parent agent while delegating only UI presentation and visual design to a user-selected child agent, then review its functional integration. Use when the user requests UI-only delegation or invokes delegate-ui.
---

# Implement the feature and delegate its UI

You own delivery, feature logic, data and functional review.
Keep one UI worker in a continuous session for presentation and visual design within the user's requirements.

## Child runtime

Before child discovery or launch, look up `orchestrator_capabilities`, including deferred tools and MCP prefixes such as `mcp__t3-code__` or `mcp__t3_code__`.
Load its schema and attempt one direct call before concluding it is absent.
Use orchestrator tools on success, otherwise harness CLIs.
Keep that runtime for all launches, continuations and nested reviews you run.

### Orchestrator tools

Reuse the successful discovery response.
Offer only listed provider instances, models, options and runtime modes.
Use the corresponding tools from the same server under the host's routing and lifecycle rules.
Skip `harness-cli.md`, `codex.md` and `claude.md`.

Request `runtimeMode: "full-access"` when authorized, listed and within the parent's permissions.
Otherwise report the narrower mode before launch.
Give each launch or continuation a unique `clientRequestId` stable across retries.
Use only tool-managed run records.
Never create local run directories or export conversations, summaries, metadata or diagnostics.
Pending child runs delay completion.
Outside T3, use the host's supported session controls for the selected continuity.

#### Choose the T3 session before launch

- **Fresh** uses a new subagent for each round, including every delegated review or re-check.
- **Continuous** uses one dedicated top-level thread per task and role from the first round onward.
  This includes implementors who must return for fixes or finalization, UI workers and reviewers selected for continuous review.

Check host restrictions and tool availability before offering either route.
A requirement to start a new `delegate_task` for every delegated review or re-check rules out resuming a review subagent.
Offer continuous review only if the host permits user-requested top-level review threads and the parent can wait for each round.

T3 requires an explicit user request to create a top-level thread.
Only ask about reviewer continuity for a requested child reviewer whose session choice is missing.
When both routes are available, ask "Should I create one T3 review thread for all rounds or use a fresh subagent each round?"
If continuity is already settled, ask only for missing thread authorization alongside other choices or in the run approval.
Reuse explicit thread requests from the prompt, applicable global instructions or approved plan.
A generic delegation request alone does not authorize a new thread.

If a requested route is unavailable, explain the conflict and obtain a supported choice before launching the affected work.
Never silently change continuity, substitute a new author or bypass restrictions by switching runtimes.

#### Fresh subagents

For each T3 delegate, call `delegate_task` with the selected provider instance, model and options in `target`, `mode: "async"`, the appropriate `role` and a self-contained minimal brief.
Record its `childThreadId` and `taskId`.
Follow the returned `next` instruction and await completion without polling.
Once settled, read the final `summary` from `task_status` by `taskId`.
Treat a failed task, provider error in the summary or missing final summary as process failure.
Cancel with `task_cancel` by `taskId`.
Never send a review follow-up to a delegate's `childThreadId`.

#### Continuous T3 threads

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

### Harness CLIs

Read the adjacent `harness-cli.md` completely before running children.
Read only the adjacent parent guide matching the agent loading this skill, `codex.md` for Codex or `claude.md` for Claude Code.
Other parents use their native managed asynchronous process facility without either guide.

## 1. Select the UI worker

Choose the [child runtime](#child-runtime) and discover workers under the [delegation rules](#delegation-rules).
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

Apply these rules across both [child runtime](#child-runtime) options, including continuations and nested delegation.

### 1. Select children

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

### 5. Sessions and continuations

Record the exact runtime session identifier for each task and role.
Never replace it, infer it from recency or use the parent's identifier.
Report an unrecoverable ID if this task's own metadata cannot establish it.

Retain the selected settings, permissions and workspace across rounds.
Follow the workflow's session choice.
Continue (resume) the recorded conversation to retain context.
When the workflow or the user's continuity choice calls for a fresh session, start a new conversation with the same settings, a self-contained brief and no prior context.

### 6. Failure and recovery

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
