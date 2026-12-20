---
name: orchestrate
description: Coordinate a task series in T3 Code with an approved schedule, optional parallel work, opt-in reviews and authorized commits.
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
---

# Coordinate a task series

Coordinate the approved schedule, review exchanges, tracking and authorized commits.
Children implement, verify, review and perform content-based ownership checks.
Never reason through implementation, decide technical findings or inspect source, tests, patches or produced artifacts, even after exit.
Read only governing instructions, task or plan documents, dependency and ownership records, session tracking, mechanical Git metadata and completed runs' final reports or bounded failure diagnostics.
Capture baselines mechanically without exposing content.

Follow the [child runtime](#child-runtime) and the [delegation rules](#delegation-rules).
Apply the embedded [review protocol](#review-protocol) only to requested reviews.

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

## 1. Agree on the run

Enumerate the requested series from the task documents without redefining tasks.
Resolve only missing dependencies, file and resource ownership, implementor settings including requested per-task overrides, scheduling, tracking, outcome-log and commit conventions.
Use T3 discovery and the delegation selection rules only for implementors and explicitly requested reviewers.
Keep one continuous implementor session per task through fixes, tracking and finalization.
Use `t3_thread_launch` for each implementor from the first round, even with fresh reviewers or reviews off.
Obtain any missing thread permission before dispatch.
Leave product decisions to implementors unless needed to start the plan.
Keep successful discovery and configuration preservation silent.
Avoid inspecting, mentioning or asking about memory settings unless requested or needed to diagnose a specific launch failure.

**Reviews default to OFF.**
Only an explicit request for this run or a review checkpoint in the requested series enables review.
Ordinary verification, generic guidance, installed skills and implementor choices confer no review authorization.
When off, skip reviewer discovery, questions, suggestions, skill checks and launches.
When requested, settle coverage (all, selected tasks or combined checkpoints), reviewer settings and continuity before confirmation.
Support different reviewers per task without assuming the implementor's model or widening coverage.

**Propose local commits after each completed step, without pushes.**
Group each implementation with its assigned reviews.
Tasks sharing a combined review form one step with a designated implementor as finalizer.
Obtain explicit approval through the confirmation below.
Preserve any no-commit instruction or other override until explicitly changed.

**Propose parallel execution where independence is plausible.**
Seek approval for the concrete schedule, accounting for shared files, generated output, databases, ports and other mutable resources.
Serialize conflicts or use project-supported separate resources.
Run sequentially when uncertain.
Within a combined step, obtain explicit approval for which completed implementations unlock later internal tasks.

Run through the requested series unless the user supplied intermediate batch boundaries.
Do not ask for a batch size by default.
Place stops between complete steps, keeping combined reviews and commits together.

## 2. Select the review route

For requested reviews only, check host restrictions before confirmation and honor explicit route preferences.
Use the user's task-specific choice of continuous or fresh review, then applicable standing instructions, including system prompts.
Ask if neither settles the choice.
If the selected mode is unavailable, obtain a new choice before dispatch.
Both routes use the selected reviewer and mutual agreement.
Propose the relayed route if the host forbids the follow-up or the implementor cannot run the selected reviewer with the approved continuity.
Relay continuous reviews yourself unless the host explicitly supports waiting through the implementor's separate reviewer thread and subsequent wake-ups to its final report.
If relaying conflicts with an explicit route preference, explain the restriction and obtain a supported choice before confirmation.
For continuous review, whoever manages review must use `t3_thread_launch` once per review assignment and send every recheck to that same top-level thread.
Use `delegate_task` for fresh reviewers only.
Passing prior findings to a new reviewer still counts as fresh review.
Designate one author session for combined responses and cross-task fixes.

- Prefer resuming the original implementor with `co-review` only when it can run its reviewer and you can wait for the full exchange.
  For a GitHub workflow supplied in the approved prompt, skip installed skill discovery and forward its literal command and pinned URL.
  Otherwise check the installed entrypoint in the actual child environment under the delegation rules.
- Otherwise relay the exchange yourself using the embedded protocol.
  This route works with only `orchestrate` installed.

## 3. Present the plan and get confirmation

Resolve missing choices first with a concise plain-text question separate from approval.
Confirm before launch.
Use exactly the following eight Markdown list fields, in this order, followed by one short plain-text confirmation question.
This is the required format, not an expandable example.
Keep the entire confirmation within 120 words, excluding link targets.
Do not add a heading, task table, introductory or closing narration, repeated model settings, or unrequested configuration details.

- 🎯 **Scope:** <plan link> · <requested task range>
- 📁 **Workspace:** <absolute path>
- 🤖 **Implementor:** <provider/model> · <effort> · <speed>
- 🔍 **Review:** OFF · not requested
- 🔀 **Schedule / stop:** <dependency order or parallel groups> · <stopping boundary>
- 💾 **Commit:** each completed step · no pushes
- 🔓 **Access:** <full host or requested restrictions>
- ⏳ **Wait / reads:** any round completion · quiet otherwise · plan/session documents + final reports

Approve this run and per-step local commits?

Use actual run settings.
Show review coverage, reviewer settings, reviewer continuity and review route only in the Review field.
Specify new threads in the corresponding Implementor and Review fields and include any missing thread creation request in the confirmation question.
Adapt the Commit field and question to an explicit commit-policy override.
Keep complete task names, per-task overrides, grouped-step finalizers, and shared-resource constraints in the orchestration record.
Link that record from the relevant field when the settings cannot fit.
Use the established tracking location or T3 run records for that record.
If higher-priority instructions require an approval-source explanation, append only one short sentence and include it in the same word limit.
Reuse approval of this exact plan rather than asking again.

## 4. Execute the approved schedule

Maintain a compact record per task:

- Task scope, dependencies, owning step, file/resource ownership, and selected settings.
- Implementor session identifier and, when applicable, every reviewer session identifier.
- Review route, round, finding ledger or delegated review report, and final response references.
- State: `waiting`, `implementing`, `reviewing`, `fixing`, `finalizing`, `done`, `blocked`, or `failed`.

Capture ownership baselines before launches, using one initial batch boundary with distinct ownership records for simultaneous tasks.
Use the approved assignment template verbatim when supplied, filling its placeholders and adding only required coordination constraints.
Otherwise give the task document, assigned session and only missing execution context.
Do not restate plan instructions or describe other sessions.
For concurrent work include:

> Other tasks are running in this checkout.
> Preserve unrelated changes, including their staging state.
> Never stage or commit them.
> Stay within your ownership and report overlaps so conflicting phases can be serialized.
> Wait for your commit turn even if normal instructions suggest committing immediately.

Serialize shared tracking writes and index operations.
All implementors must wait for their authorized commit turn.

Dispatch all ready work asynchronously.
Then wait quietly for **any** active run to finish or for user steering, cancellation or status requests.
Follow the child runtime's wait and wake-up instructions for each run, including when a timeout requires yielding the turn.
Where only bounded blocking waits exist, cycle them across active handles using lifecycle status alone.
Never infer progress from files, Git, tracking documents, response existence or streams.
Avoid narration of unchanged status, elapsed time, edits or missing responses.

After each round read only that run's final response or bounded failure diagnostic.
Update its record, dispatch newly ready work within the approved batch and resume waiting.
Apply these readiness rules:

- Start assigned individual reviews immediately after implementation while independent work continues.
- Start combined review only after all included implementations and prerequisite individual reviews finish.
- Proceed directly to finalization when no assigned review remains.
- Release dependent steps only after prerequisites finish reviews, tracking and required commits.

## 5. Run the assigned review

### Implementor-managed co-review

Resume the original implementor with the explicit skill invocation, task scope, selected reviewer provider, model, effort, speed and continuity.
Use the approved review prompt verbatim after substitution, starting with `$co-review` for the GitHub workflow.
Forward any explicit request for a reviewer thread along with approved access, concurrency constraints and commit restrictions.
The implementor owns fixes and rebuttals.
Keep the task in `reviewing` or `fixing` until its mutual-agreement report accounts for every finding and covers the final state.
A turn that yields pending a reviewer wake-up is interim.
Only resume the implementor for an incomplete final report, including a generic success claim with outstanding items, once the exchange has settled.

If the skill fails to load, preserve the work and report the failure.
Relay with the same reviewer selection unless that conflicts with an explicit route preference, in which case resolve the choice first.
Use failure recovery for provider, model, access or quota errors instead of changing routes.

### Orchestrator-mediated review

Launch the selected reviewer with the embedded protocol's brief, task definition, ownership boundary and original implementor report.
Include the task-owned file list from the implementor and pass the no-repair instructions directly.
Neither child needs an installed review skill.
Pause author edits during review and delegate content checks.

Relay findings and evidence to the same author for itemized responses, accepted fixes, supported rebuttals and a change list.
Update the ledger and relay the exchange through the mutual-agreement loop using the selected continuity.
Send even a clean initial verdict to the author for acceptance.
Require another review after any edit to reviewed work.
Never resolve an item yourself.
Finish only on documented mutual agreement.

## 6. Finalize and commit a step

Require complete implementation and assigned review reports for every task, with no outstanding findings, blockers or user decisions.
Confirm tracking from permitted records and reports.
Resume the responsible implementor to correct missing or inaccurate task tracking.
Never edit its task content or tracking yourself.
Bookkeeping outside the review subject may follow sign-off.
Re-review changes to reviewed work.

Record completed work, review disposition, final response references and remaining verification or user actions in the agreed location.
Distinguish unreviewed implementor claims from reviewed conclusions.

When commits are disabled, record the policy and skip staging and committing.
Otherwise keep the step in `finalizing` and serialize these follow-ups across all steps:

1. Resume the original implementor or grouped-step finalizer to stage and commit only proven step-owned changes under inherited conventions.
   Instruct the finalizer to preserve pre-existing work and other agents' changes, even in sequential runs.
2. Require an ownership summary and commit hash, or a confirmed no-change outcome without an empty commit.
   Block on uncertain ownership or commit failure.

Only then mark the step done, report briefly and dispatch newly ready work.

## 7. Boundaries, blockers and failures

At a batch boundary settle all active tasks and reviews.
Show a consolidated table of task status, review status, outcome or blocker and applicable commit.
Link outcome records, identify next tasks and wait for user continuation before the next batch.

On a required decision or process failure stop new launches and let active independent sessions settle.
Record results, preserve sessions and apply delegation recovery rules.
Treat enforced denials, missing credentials and unavailable services as blockers.
Present unresolved questions to the user and resume the same affected session after an answer.
Never skip blocked tasks, proceed with dependents or take over implementation or review.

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
