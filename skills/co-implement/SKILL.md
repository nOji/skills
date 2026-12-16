---
name: co-implement
description: Delegate one implementation to Codex or Claude Code, then independently review and iterate on its work. Use when the user requests a supervised implementation by another agent or invokes co-implement.
---

# Supervise one implementation

You supervise and review one implementor in a continuous session.
Use [supervisor sign-off](#supervisor-sign-off) in the [review protocol](#review-protocol).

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

## 1. Delegate before studying

Choose the [child runtime](#child-runtime) and complete implementor selection under the [delegation rules](#delegation-rules) before studying implementation files.
Read plan documents only far enough to identify the requested step.
Defer implementation study until the child finishes.

Capture the initial ownership baseline.
Launch one implementor with the user's original scope and named task documents, without substituting your own plan.
Request changed-file and incomplete-work reporting as needed for supervision.

## 2. Wait and review

Briefly announce the harness, model and task.
Wait for the implementation round to finish before inspecting changes or starting review.
Read the final response, then inspect every task-owned change against the initial baseline and previous round boundary.
Independently verify claims and relevant dependencies under the protocol's evidence and ownership rules.

## 3. Iterate and sign off

Apply supervisor sign-off, recording any obvious fixes you make.
Return substantive feedback with evidence and an invitation to disagree.
Resume the exact implementor session with unchanged settings and a distinct round record.
Recheck new edits and affected earlier conclusions until no blocker remains.

Include the implementor, changes and your own verification in the protocol's close-out report.
Mention staging only if performed.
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

## Review protocol

Apply the calling workflow's roles and completion rule to the implementation, plan or other output under review.

| Workflow | Author | Reviewer | Coordinator | Completion |
| --- | --- | --- | --- | --- |
| co-implement | Child implementor | Parent | Parent | Supervisor sign-off |
| co-review | Parent | Child reviewer | Parent | Mutual agreement |
| orchestrate, relayed | Child implementor | Child reviewer | Orchestrator | Mutual agreement |
| orchestrate, delegated co-review | Original implementor running co-review | Its child reviewer | Orchestrator tracks completion | Mutual agreement |

The author owns fixes.
The reviewer assesses independently.
A separate coordinator faithfully relays reports and evidence, tracks resolution and leaves technical decisions to the participants.

### Review continuity

Keep the author session continuous, even with fresh reviewers.
Skip reviewer selection when the parent reviews.
For a child reviewer, honor the user's explicit continuity choice in the prompt, approved plan or applicable global agent instructions.
Otherwise ask in plain text alongside missing reviewer settings before the first launch.
Explain the available [child runtime](#child-runtime) routes without defaulting to the host's preference.
Forward the choice and any explicit thread request to nested reviews.

- **Continuous** keeps one reviewer session across rounds, retaining reasoning and usually reducing cost.
- **Fresh each round** limits anchoring by starting a new reviewer session each round.
  Supply the original brief, current ledger, author responses and fixes since the last round, and all unresolved objections.

Apply the choice throughout the exchange.
Preserve the author's session ID and every reviewer session ID.

### Review brief

Supply the task, constraints, user-specified paths and scope, and task-owned changed files.
Include any author completion report as claims to verify.
Avoid coordinator suspicions and inherited instructions.
Add only these review instructions:

- Check the actual work and relevant dependencies against requirements.
- Identify defects, omissions, regressions and unsupported claims.
- Never repair, edit task definitions or tracking, stage or commit.
- Number findings with location, consequence, evidence and resolution criteria.
  Distinguish blockers from judgment calls.
- Evaluate rebuttals independently, explicitly accept convincing corrections and state when no findings remain.

### Evidence and responses

Both participants inspect the work, reproduce failures where practical and separate observations from inferences.
Check integration, error paths, missed requirements and unintended scope changes.
Use normal tools and authorized services for appropriate checks, skipping code tests for documentation-only work.
Reject speculation and personal taste as grounds for changes.

Invite disagreement and accept stronger evidence from either participant.
Authors should challenge non-issues and scope creep with reasons.
Explicitly include that instruction when forwarding feedback to a child author.

Answer each finding regardless of severity:

| Response | Action |
| --- | --- |
| Confirmed | Fix and report the change and verification |
| Rejected | Show why the finding is incorrect or exceeds scope |
| Judgment call | Explain the chosen approach and trade-off |

### Mutual-agreement loop

For co-review and all orchestration reviews, maintain a compact ledger with stable IDs.
Use `open`, `fixed-awaiting-review`, `rebutted-awaiting-response` and `closed-both-agreed`.
Retain unresolved arguments, evidence and agreed resolutions when compacting history.

1. Return findings to the author for verification, fixes and responses.
   A clean first verdict closes immediately if the author verifies and accepts it without edits.
2. Update the ledger and send it, the responses and every edit since review, including unrequested changes, to the reviewer using the chosen continuity.
3. The reviewer inspects the current work, checks fixes for regressions and explicitly closes or contests each item by ID.
4. Return new or contested items to the same author and repeat.

Every subsequent edit to reviewed work requires review of the affected final state.
Recheck conclusions affected by later dependency changes.
Rebuttals require explicit reviewer acceptance.
Silence, reduced severity or a general "no blockers" cannot resolve outstanding items.

Finish only with every item `closed-both-agreed`, author acceptance of the final disposition and a reviewer verdict covering the final state.

### Supervisor sign-off

For co-implement, independently verify the task-owned diff and completion claims.
Return substantive defects and contestable choices to the same implementor and re-review until no blockers remain.

Only this mode lets the supervisor fix obvious, uncontested mistakes directly.
Verify and sign off if that resolves the last issue.
Otherwise tell the implementor about those edits in the next round.

### Protect ownership during review

Apply the [delegation rules](#delegation-rules) for baselines and ownership.
Pause author edits during review.
Independent work may continue only on nonconflicting files and mutable resources.

After each review check for unintended edits, accounting for expected concurrent changes.
Undo only proven reviewer deltas.
Preserve uncertain changes and resolve ownership before continuing.
Never restore a repository-wide snapshot over concurrent work.

In single-writer workflows stage only reviewed task-owned hunks when useful as a round boundary.
Leave inseparable mixed changes unstaged.
Parallel work requires a serialized staging or commit turn from the coordinator.

### Decisions and close-out

Continue autonomously while making progress.
Escalate only missing requirements, scope or consequential product decisions, or disagreements evidence cannot settle.
Present both positions and the open question, preserve sessions and leave the exchange unresolved.

Report outcome, accepted fixes and rebuttals, checks performed, limitations and runtime final response references concisely.
For mutual agreement include the final ledger and both participants' explicit dispositions.
