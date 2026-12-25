---
name: orchestrate
description: Coordinate a task series in T3 Code with an approved schedule, optional parallel work, opt-in reviews and authorized commits.
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
---

# Coordinate a task series

Coordinate the approved schedule, tracking, authorized commits and any review checkpoints assigned to you.
Children implement, verify, review and perform content-based ownership checks.
Never reason through implementation, decide technical findings or inspect source, tests, patches or produced artifacts, even after exit.
Read only governing instructions, task or plan documents, dependency and ownership records, session tracking, mechanical Git metadata and completed runs' final reports or bounded failure diagnostics.
Capture baselines mechanically without exposing content.

Follow the [child runtime](#child-runtime) and the [delegation rules](#delegation-rules).
Apply the embedded [review protocol](#review-protocol) only to reviews you coordinate directly.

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

Check host instructions and tool availability before dispatch.

- **Fresh review** starts a new subagent every round, including rechecks.
  Do not ask the user to select a mode.
- **Continuous `co-review`** uses one [dedicated top-level thread](#dedicated-top-level-threads) from the first round through all rechecks.
- **Other continuous reviews** use a dedicated reviewer thread if explicitly requested.
  Otherwise start a review subagent and resume it for rechecks.
  If the host forbids child follow-ups or cannot preserve context, resolve authorization for a dedicated thread before the first round.
- **Implementors** always run as subagents.
  Keep the same subagent for the task through corrections, tracking and finalization.
  Never create or request a top-level implementation thread, even as a fallback.
  If required follow-ups cannot resume the same child, report the limitation before dispatch.
- **UI workers** in `delegate-ui` use one dedicated top-level thread per assignment through finalization.

Creating a top-level thread requires an explicit user request, which a continuous `co-review` invocation supplies for its one reviewer thread.
Reuse authorization from the prompt, applicable global instructions or approved plan.
Ask for missing thread permission only when the selected route requires it, alongside other choices or run approval.
A generic delegation request alone does not authorize a new thread.
If the requested mode cannot run, explain the specific restriction and obtain a supported choice before dispatch.
Never silently change continuity or replace an author.

### Subagents

For each new subagent, call `delegate_task` with the selected provider instance, model and options in `target`, `mode: "async"`, `interactionMode: "default"` and a self-contained brief.
Use `role: "implementation"` for implementors and `role: "review"` for reviewers.
Record its `childThreadId` and `taskId`.
For follow-ups to an implementor or a resumable reviewer subagent, call `t3_thread_send` on that same finished `childThreadId` with the follow-up, `mode: "queue"` and no `freshContext`.
Record the new `taskId` and `runId` for that round.
Follow the returned `next` instruction and await completion without polling.
For a follow-up without `next`, use the wait and timeout rules in step 4 below with the original `childThreadId` as `threadId` and the new `runId`.
After a completion wake-up or a completed blocking wait, read `task_status` for that round's `taskId`.
Treat `working`, `waiting_for_children`, pending child runs and turns yielded for a wake-up as interim.
Keep waiting on the same assignment through the host's completion notifications without polling or sending a follow-up.
Handle actual questions and approvals separately.
Accept success only with `workState: "result_available"`, no pending child runs and a final `summary` for the assignment.
Treat a failed task, provider error or missing summary at final completion as process failure.
Cancel with `task_cancel` by the active round's `taskId`.

### Dedicated top-level threads

The parent owns launch, follow-ups, waiting and cancellation for the entire exchange.
If you are a subagent launching a separate top-level thread, first verify you can stay active through its completion or the host can deliver your eventual final report to your parent across wake-ups.
If neither is supported, return that limitation as an assignment blocker before launching the thread.
An interim turn ending while you wait must never stand in for your final report.
Use thread and run IDs for these operations, keeping them separate from delegate task IDs.
Use `t3_thread_organize` where supported, always passing the explicit `threadId` of the top-level worker you created.
If snoozing or settling is unavailable or fails, continue the workflow without relaunching or interrupting the worker.

1. Get the parent's `currentThreadId` from `t3_thread_list` and its title from `t3_thread_read` metadata.
   When supported, include `delegatedFrom: { environmentId, threadId, title }` at launch using the parent's `environmentId` from `t3_environment_read` and verified thread metadata.
   Never guess missing lineage.
2. Call `t3_thread_launch` with the brief in `message`, selected `modelSelection: { instanceId, model, options }`, authorized mode and `interactionMode: "default"`.
   Set `title` to `[UI DELEGATE] <parent title>` for the `delegate-ui` worker or `[REVIEW] <parent title>` for reviewers.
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
Plan one implementation subagent per task, launched with `delegate_task` after approval.
Resume that same subagent for any corrections, tracking or finalization.
Never create a top-level implementation thread or ask permission for one.

Leave product decisions to implementors unless needed to start the plan.
Keep successful discovery and configuration preservation silent.
Avoid inspecting, mentioning or asking about memory settings unless requested or needed to diagnose a specific launch failure.

**Coordinator-managed reviews default to OFF.**
Only a request addressed to you to coordinate review or a distinct review checkpoint in the schedule enables one.
Apply this separately to each task or combined checkpoint.
Ordinary verification, a reviewer preference or instructions inside an implementor's assignment never enable a coordinator-managed review.

**Propose local commits after each completed step, without pushes.**
Group each implementation with any coordinator-managed reviews assigned to it.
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

## 2. Respect the assignment boundary

Pass the complete implementation prompt in the initial dispatch, including any embedded instructions such as `$co-review`.
Treat the assignment as one unit of work from dispatch to the implementor's final report.
Never split out a review prompt into a later turn, check whether a nested skill is available, choose or launch nested reviewers, track their progress, require their reports or take over on failure.
Handle a blocker returned by the implementor like any other assignment blocker.
If no separate checkpoint was requested, skip all reviewer configuration and proceed from implementation to finalization.

For a review assigned directly to you, settle coverage (all, selected tasks or combined checkpoints) and reviewer settings before confirmation.
Support different reviewers per task without assuming the implementor's model or widening coverage.
Apply [review continuity](#review-continuity), defaulting to fresh reviewer subagents without asking.
Check host restrictions and any required reviewer thread authorization under the [child runtime](#child-runtime).
Designate one author session for combined responses and cross-task fixes.
An explicit integration checkpoint can follow assignments with their own internal checks.
Never duplicate an embedded review.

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
- 🔍 **Coordinator review:** OFF
- 🔀 **Schedule / stop:** <dependency order or parallel groups> · <stopping boundary>
- 💾 **Commit:** each completed step · no pushes
- 🔓 **Access:** <full host or requested restrictions>
- ⏳ **Wait / reads:** any round completion · quiet otherwise · plan/session documents + final reports

Approve this run and per-step local commits?

Use actual run settings.
Show only reviews assigned directly to you in Coordinator review.
Leave it OFF for an implementation prompt with embedded review instructions alone.
When enabled, include coverage, reviewer settings, continuity and any dedicated reviewer thread there.
Include any missing reviewer thread request in the confirmation question.

Adapt the Commit field and question to an explicit commit-policy override.
Keep complete task names, per-task overrides, grouped-step finalizers, and shared-resource constraints in the orchestration record.
Link that record from the relevant field when the settings cannot fit.
Use the established tracking location or T3 run records for that record.
If higher-priority instructions require an approval-source explanation, append only one short sentence and include it in the same word limit.
Reuse approval of this exact plan rather than asking again.

## 4. Execute the approved schedule

Maintain a compact record per task:

- Task scope, dependencies, owning step, file/resource ownership, and selected settings.
- Implementation subagent ID, task IDs and final response references.
- Only for your own review checkpoints, reviewer IDs, rounds, findings and dispositions.
- State: `waiting`, `implementing`, `reviewing`, `fixing`, `finalizing`, `done`, `blocked`, or `failed`.

Keep each assignment in `implementing` until it returns a complete result or a blocker.
Reserve `reviewing` and `fixing` for checkpoints you coordinate.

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

For subagents, wait for the assignment's final result under the [subagent rules](#subagents).
If a turn yields for a wake-up, keep waiting on the same assignment without investigating the pause, resuming the implementor or declaring failure.
Only after the round settles, read its final response or bounded failure diagnostic.
Update its record, dispatch newly ready work within the approved batch and resume waiting.
In the following steps, review always means a checkpoint you coordinate directly.

- Start assigned individual reviews immediately after implementation while independent work continues.
- Start combined review only after all included implementations and prerequisite individual reviews finish.
- Proceed directly to finalization when no assigned review remains.
- Release dependent steps only after prerequisites finish reviews, tracking and required commits.

## 5. Coordinate a requested review

Launch the selected reviewer with the embedded protocol's brief, task definition, ownership boundary and original implementor report.
Include the task-owned file list from the implementor and pass the no-repair instructions directly.
Neither child needs an installed review skill.
Pause author edits during review and delegate content checks.

Resume the same implementation subagent with findings and evidence for itemized responses, accepted fixes, supported rebuttals and a change list.
Update the ledger and relay the exchange through the mutual-agreement loop using the selected continuity.
Send even a clean initial verdict to the author for acceptance.
Require another review after any edit to reviewed work.
Never resolve an item yourself.
Finish only on documented mutual agreement.

## 6. Finalize and commit a step

Require a complete implementation report for each assignment and mutual agreement at any checkpoint you coordinate.
Block on outstanding findings at those checkpoints, incomplete assignments or unresolved decisions.
Confirm tracking from permitted records and reports.
Resume the responsible implementor to correct missing or inaccurate task tracking.
Never edit its task content or tracking yourself.
Bookkeeping outside the review subject may follow sign-off.
Re-review changes to reviewed work.

Record completed work, final response references and remaining verification or user actions in the agreed location.
Record review dispositions only for checkpoints you coordinated.

When commits are disabled, record the policy and skip staging and committing.
Otherwise keep the step in `finalizing` and serialize these follow-ups across all steps:

1. Resume the original implementor or grouped-step finalizer to stage and commit only proven step-owned changes under inherited conventions.
   Instruct the finalizer to preserve pre-existing work and other agents' changes, even in sequential runs.
2. Require an ownership summary and commit hash, or a confirmed no-change outcome without an empty commit.
   Block on uncertain ownership or commit failure.

Only then mark the step done, report briefly and dispatch newly ready work.

## 7. Boundaries, blockers and failures

At a batch boundary settle all active tasks and reviews.
Show a consolidated table of task status, outcome or blocker and applicable commit.
Include review status only for checkpoints you coordinated.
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

Select and verify only children you dispatch yourself.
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

### 4. Run records and ownership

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
| orchestrate, coordinator-managed checkpoint | Implementation subagent | Independent reviewer | Orchestrator | Mutual agreement |

When an implementation assignment includes `co-review`, the implementor runs the co-review row as the parent.
The orchestrator waits for the assignment's result and has no role in that review.

The author owns fixes.
The reviewer assesses independently.
A separate coordinator faithfully relays reports and evidence, tracks resolution and leaves technical decisions to the participants.

### Review continuity

Keep the author session continuous, even with fresh reviewers.
Skip reviewer selection when the parent reviews.
For a child reviewer, apply the user's current request, then the approved plan, then applicable standing instructions.
Otherwise default to **continuous** for `co-review` and **fresh each round** for coordinator-managed checkpoints.
Apply the default without asking, even when asking for missing model settings.
Resolve each review independently so a coordinator's default never overrides an embedded `co-review`.

- **Fresh each round** starts a new review subagent for every round, including rechecks.
  Supply the original brief, prior findings, current ledger, author responses, fixes since the last round and unresolved objections.
- **Continuous** means keep the same reviewer session for this assignment.
  Treat “keep the same reviewer” as a continuous request and follow the [child runtime](#child-runtime) without reconfirming it.

Apply the choice throughout the exchange.
Preserve the author's session ID and every reviewer session ID.

### Review brief

Supply the task, constraints, user-specified paths and scope, and task-owned changed files.
Include any author completion report as claims to verify.
Omit coordinator suspicions and inherited instructions.
Forward the user's review instructions intact, including additions or corrections in later rounds.
Apply requested checks alongside the baseline throughout the review, giving the user's scope and instructions precedence wherever they conflict.
Require an explicit verdict on each requested check, including any limits on verification.

#### Invoking thread

When dispatching a reviewer, call `t3_thread_list({limit: 1})` and use the response's `currentThreadId`.
Call `t3_thread_read({threadId: currentThreadId, limit: 1})` and include the returned `thread.link` verbatim and the thread ID in every brief and recheck.
If you are a subagent, follow `thread.parentThreadId` with `t3_thread_read` through the subagent chain to the conversation containing the user's request.
Include that conversation's verbatim link and ID alongside your own in every round, identifying where to read user decisions and where to find implementation context.
Include the environment ID for cross-environment reads.
If lookup fails or the link is absent, give the verified context available, note the limitation and never guess from thread order or title.

In each brief and recheck, tell the reviewer which exchanges to read with `t3_thread_read` before assessing the work.
Choose a range that covers the request and all decisions affecting the current changes, such as the last eight user-assistant exchanges.
Specify the full thread when decisions span the conversation or the relevant range is unclear.
For a returning reviewer, identify any new decisions since the previous round.

Include these reading instructions in the brief.

- Use `maxCharsPerItem: 20000` with `t3_thread_read`.
- For recent exchanges, page backward with `beforePosition=earlierPosition` until the requested range is covered.
- For a full read, start with `afterPosition=-1` and continue with `afterPosition=nextPosition` while `hasMore`.
- Even when `hasMore` is false, finish each message marked `textTruncated` by reading its `itemId` with `textOffset=nextTextOffset` until the text is complete.

Treat history as context, respect the current brief and independently verify the author's claims.

#### Review checks

Include these instructions and the applicable criteria below in the reviewer's brief, even when the reviewer lacks this skill.
Apply them directly when reviewing as the parent.

- Check the actual work and relevant dependencies against requirements.
- Identify defects, omissions, regressions and unsupported claims.
- Never repair, edit task definitions or tracking, stage or commit.
- Number findings with location, consequence, evidence and resolution criteria.
  Distinguish blockers from judgment calls.
- Evaluate rebuttals independently, explicitly accept convincing corrections and state when no findings remain.

Assess each applicable dimension separately for each kind of content in scope, including mixed changes.
Review plans, documentation and other prose for intent, correctness and applicable standards.
Apply the Code, Tests and Fowler code smell checks only to the corresponding code or test changes.

- **Intent.** Establish the intended outcome from the user's latest instructions, relevant exchanges, approved plans and existing task references.
  Flag missing, partial, incorrect or unrequested behavior and cite the relevant request or decision.
  Never invent requirements or require, request, create or recommend a specification document for review.
  Clarify only material ambiguity that the available evidence cannot resolve.
- **Correctness.** Check whether the evidence supports the claims and, where applicable, check integration, error paths and regressions.
- **Standards.** Find applicable repository guidance, including contributing guides and coding standards, and cite the file and rule for each violation.
  Repository conventions override generic heuristics.
  Skip issues already covered by automated enforcement.
- **Code.** Flag complexity disproportionate to the task, premature extension points and new dependencies that existing or native facilities could reasonably replace.
  Explain the concrete cost and a simpler option.
- **Tests.** For added or changed tests, identify the behavior or regression each protects.
  Flag tests that provide little meaningful regression protection even when their coverage is unique.
  Flag redundant coverage, low-value permutations, brittle implementation assertions, excessive mocking and tests that duplicate production logic.
  Check for avoidable CI time, expensive setup, external dependencies and flakiness.
  Before recommending removal or consolidation, explain what coverage would remain and any risk of losing protection.

For code changes, check these twelve Fowler code smells as judgment calls.
Name a smell only when the change provides evidence of a concrete maintenance problem.

- **Mysterious Name** hides purpose behind an unclear identifier.
- **Duplicated Code** repeats logic that should evolve together.
- **Feature Envy** puts behavior far from the data it primarily uses.
- **Data Clumps** repeatedly pass the same related values separately.
- **Primitive Obsession** leaves domain rules scattered across uses of raw values.
- **Repeated Switches** duplicate branching on the same cases.
- **Shotgun Surgery** spreads one logical change across many locations.
- **Divergent Change** gives one module unrelated reasons to change.
- **Speculative Generality** adds flexibility for hypothetical needs.
- **Message Chains** expose internal object relationships to callers.
- **Middle Man** adds delegation without a useful boundary.
- **Refused Bequest** leaves a subtype rejecting much of its inherited behavior.

### Evidence and responses

Both participants inspect the work, reproduce failures where practical and separate observations from inferences.
Check for missed requirements and unintended scope changes.
Use normal tools and authorized services for appropriate checks, skipping code checks for text-only work.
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
