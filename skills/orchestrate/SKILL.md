---
name: orchestrate
description: Coordinate a task series in T3 Code with an approved schedule, optional parallel work, opt-in reviews and authorized commits.
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
metadata:
  author: Nojan Arman
  github: https://github.com/nOji
  version: "1.0.0"
---

# Coordinate a task series

Own the approved schedule, tracking, commit coordination and assigned review checkpoints.
Children own implementation, verification, technical judgment and content-based ownership checks.

**Read only** governing instructions, task or plan documents, dependency and ownership records, session tracking, mechanical Git metadata and completed runs' final reports or bounded failure diagnostics.
Capture baselines mechanically without exposing content.
Never inspect source, tests, patches or produced artifacts, reason through implementation or decide findings, even after exit.

Follow the [child runtime](#child-runtime) and the [delegation rules](#delegation-rules).
Apply the embedded [review protocol](#review-protocol) only to reviews you coordinate directly.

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
| Implementation | [Subagent](#subagents) only | Resume the same child for corrections, tracking and finalization |
| Fresh review | Review subagent | New subagent every round, without a mode question |
| Continuous `co-review` | One [dedicated top-level thread](#dedicated-top-level-threads) | Reuse from round one |
| Other continuous review | Resumable review subagent unless a dedicated thread is explicitly requested | Keep the same reviewer |
| `delegate-ui` | One dedicated top-level thread per assignment | Keep it through finalization |

If implementation follow-ups cannot resume the child, report the limitation before dispatch.
Never request or create a top-level implementation thread.
For other continuous reviews where child follow-ups are forbidden or lose context, resolve dedicated thread authorization before round one.

A top-level thread needs an explicit user request.
Continuous `co-review` supplies it for its one reviewer.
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
   Set `title` to `[UI DELEGATE] <parent title>` for the `delegate-ui` worker or `[REVIEW] <parent title>` for reviewers.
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

## 1. Agree on the run

Enumerate tasks as defined in the requested series.
Resolve only gaps in dependencies, file and resource ownership, implementor settings and requested overrides, scheduling, tracking, outcome logs and commit conventions.
Leave product decisions to implementors unless needed to start.
Keep successful discovery and configuration preservation silent.
Discuss or inspect memory settings only on request or to diagnose a specific launch failure.

- **Assignment.** Plan one implementation subagent per task via `delegate_task` after approval.
  Resume it for all corrections, tracking and finalization.
  Never create or request a top-level implementation thread.
- **Step.** Group each task with its assigned coordinator reviews.
  Tasks sharing a combined review form one step with a designated implementor as finalizer.
  Get explicit approval for which completions unlock later tasks inside that step.
- **Commits.** Propose local commits per completed step without pushes.
  Obtain explicit approval in step 3 and preserve overrides, including no-commit decisions, until explicitly changed.
- **Schedule.** Propose concrete parallel groups where independence is plausible.
  Account for shared files, generated output, databases, ports and other mutable resources.
  Serialize conflicts or use project-supported separate resources.
  Run sequentially when uncertain.
- **Stops.** Cover the full requested series unless the user supplied intermediate batch boundaries.
  Skip batch-size questions by default.
  Stop only between complete steps so combined reviews and commits stay together.

## 2. Identify who owns each review

**Coordinator review defaults to OFF** for each task or combined checkpoint.
Only a review request addressed to you as coordinator or a distinct scheduled review checkpoint enables it.
Verification, reviewer preferences and embedded instructions alone leave it off.

### Inside the assignment

Send the complete implementation prompt on first dispatch, including embedded instructions such as `$co-review`.
Treat everything through the implementor's final report as one assignment.
The implementor owns nested skill availability, reviewer selection, dispatch, progress, reports and recovery.
Never split off the review into a later turn, manage or duplicate it, require nested reports or take over on failure.
Handle a returned blocker like any assignment blocker.
Without a separate checkpoint, skip reviewer configuration and go straight from implementation to finalization.

### Assigned to the coordinator

Before confirmation, settle coverage (all, selected tasks or combined checkpoints) and reviewer settings.
Allow per-task reviewers without assuming the implementor's model or widening coverage.
Apply [review continuity](#review-continuity) silently, defaulting to fresh subagents.
Check host restrictions and any needed thread permission under the [child runtime](#child-runtime).
Designate one author session for combined responses and cross-task fixes.
An explicit integration checkpoint may follow internally reviewed assignments.

## 3. Present the plan and get confirmation

If the user already approved this exact plan, skip to step 4.
Otherwise resolve missing choices first in a separate concise plain-text question.
Before launch send exactly these eight Markdown fields in order and one short plain-text confirmation question, within 120 words excluding link targets.
Omit headings, task tables, narration, repeated settings and unrequested configuration.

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

## 4. Execute the approved schedule

### Record each task

- Task scope, dependencies, owning step, file/resource ownership, and selected settings.
- Implementation subagent ID, task IDs and final response references.
- Only for your own review checkpoints, reviewer IDs, rounds, findings and dispositions.
- State: `waiting`, `implementing`, `reviewing`, `fixing`, `finalizing`, `done`, `blocked`, or `failed`.

Keep each assignment in `implementing` until it returns a complete result or a blocker.
Reserve `reviewing` and `fixing` for checkpoints you coordinate.

### Dispatch ready work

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

### Wait for any completion

Wait quietly for **any** active run to finish or for user steering, cancellation or status requests.
Follow the child runtime's wait and wake-up instructions for each run, including when a timeout requires yielding the turn.
Where only bounded blocking waits exist, cycle them across active handles using lifecycle status alone.
Never infer progress from files, Git, tracking documents, response existence or streams.
Avoid narration of unchanged status, elapsed time, edits or missing responses.

For subagents, wait for the assignment's final result under the [subagent rules](#subagents).
If a turn yields for a wake-up, keep waiting on the same assignment without investigating the pause, resuming the implementor or declaring failure.
Only after the round settles, read its final response or bounded failure diagnostic.
Update its record, dispatch newly ready work within the approved batch and resume waiting.

### Release work by dependency

From here, review means only a checkpoint assigned to you.

- Start assigned individual reviews immediately after implementation while independent work continues.
- Start combined review only after all included implementations and prerequisite individual reviews finish.
- Proceed directly to finalization when no assigned review remains.
- Release dependent steps only after prerequisites finish reviews, tracking and required commits.

## 5. Coordinate a requested review

1. Pause author edits and delegate content checks.
   Give the selected reviewer the protocol's [brief](#review-brief), task definition, ownership boundary, original implementor report, implementor's task-owned file list and direct no-repair instructions.
   Neither child needs an installed review skill.
2. Resume the same implementation subagent with findings and evidence.
   Require itemized responses, accepted fixes, supported rebuttals and a change list.
   Send even a clean first verdict for author acceptance.
3. Maintain the ledger and relay the [mutual-agreement loop](#mutual-agreement-loop) using the chosen continuity.
   Require review after every edit to reviewed work.
   Leave decisions to the participants and finish only with documented mutual agreement.

## 6. Finalize and commit a step

Keep the step open until all three conditions hold.

- Every assignment has a complete implementation report and all required decisions are resolved.
- Every assigned review has mutual agreement with no open findings.
  Bookkeeping outside the review subject may follow sign-off.
  Re-review any change to reviewed work.
- Tracking is accurate according to permitted records and reports.
  Resume the responsible implementor for corrections.
  Never edit its task content or tracking yourself.

Record completed work, final response references and remaining verification or user actions in the agreed location.
Include dispositions only for reviews you coordinated.

When commits are disabled, record the policy and skip staging and committing.
Otherwise keep the step in `finalizing` and serialize these follow-ups across all steps:

1. Resume the original implementor or grouped-step finalizer to stage and commit only proven step-owned changes under inherited conventions.
   Instruct the finalizer to preserve pre-existing work and other agents' changes, even in sequential runs.
2. Require an ownership summary and commit hash, or a confirmed no-change outcome without an empty commit.
   Block on uncertain ownership or commit failure.

Only then mark the step done, report briefly and dispatch newly ready work.

## 7. Boundaries, blockers and failures

**Batch boundary.** Settle all active tasks and reviews.
Show a consolidated table of task status, outcome or blocker and applicable commit.
Include review status only for checkpoints you coordinated.
Link outcome records, identify next tasks and wait for user continuation before the next batch.

**Required decision or process failure.** Stop new launches and let active independent sessions settle.
Record results, preserve sessions and apply delegation recovery rules.
Treat enforced denials, missing credentials and unavailable services as blockers.
Present unresolved questions to the user and resume the same affected session after an answer.
Never skip blocked tasks, proceed with dependents or take over implementation or review.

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

## Review protocol

Choose the row for the workflow that owns this review, whether the subject is a plan, implementation or other output.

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

Keep the author throughout.
Record the author's session ID and every reviewer session ID.
When the parent reviews, skip reviewer selection.

For each child review independently, use the current request, then the approved plan, then standing instructions.
Apply any remaining default silently, even when asking about model settings.

| Mode | Default for | What to dispatch |
| --- | --- | --- |
| Continuous | `co-review`, including embedded assignments | Resume the same reviewer for this assignment |
| Fresh each round | Coordinator-managed checkpoints | New review subagent for every round including rechecks |

Treat “keep the same reviewer” as continuous.
Follow the [child runtime](#child-runtime) throughout without reconfirmation.
Give each fresh reviewer the original brief, prior findings, current ledger, author responses, fixes since last round and unresolved objections.

### Review brief

Build a self-contained brief for each new reviewer.
For a returning reviewer, send only the follow-up with updated context, required thread references and the reading range.

1. Give the task, constraints, user paths and scope, and task-owned changed files.
   Frame any author completion report as claims to verify.
   Omit coordinator suspicions and inherited instructions.
2. Forward the user's review instructions intact, including later additions and corrections.
   Apply them alongside the baseline throughout, giving user scope and instructions precedence on conflicts.
   Require a verdict and verification limits for every requested check.
3. Include [conversation context](#invoking-thread) and the applicable [review checks](#review-checks), even for reviewers without this skill.

#### Invoking thread

On every launch and recheck, give the reviewer both the source of user decisions and the implementation context.

1. Call `t3_thread_list({limit: 1})`, then `t3_thread_read({threadId: currentThreadId, limit: 1})` with the returned `currentThreadId`.
   Include your thread ID and verbatim `thread.link`.
2. As a subagent, follow `thread.parentThreadId` via `t3_thread_read` up to the conversation containing the request.
   Include its ID and verbatim link alongside yours.
   Supply the environment ID for cross-environment reads.
   If lookup or a link fails, give verified context and the limitation.
   Never infer identity from title or ordering.
3. Specify which exchanges to read before assessment.
   Choose a range covering the request and all relevant decisions, such as the last eight user-assistant exchanges.
   Specify the full thread if decisions span it or the range is unclear.
   Identify decisions added since a returning reviewer's last round.

Include these reading instructions in the brief.

- Use `maxCharsPerItem: 20000` with `t3_thread_read`.
- For recent exchanges, page backward with `beforePosition=earlierPosition` until the requested range is covered.
- For a full read, start with `afterPosition=-1` and continue with `afterPosition=nextPosition` while `hasMore`.
- Even when `hasMore` is false, finish each message marked `textTruncated` by reading its `itemId` with `textOffset=nextTextOffset` until the text is complete.

Treat history as context, respect the current brief and independently verify the author's claims.

#### Review checks

Apply these checks yourself when reviewing as parent.
Give the reviewer these instructions.

- Check the actual work and relevant dependencies against requirements.
- Identify defects, omissions, regressions and unsupported claims.
- Never repair, edit task definitions or tracking, stage or commit.
- Number findings with location, consequence, evidence and resolution criteria.
  Distinguish blockers from judgment calls.
- Evaluate rebuttals independently, explicitly accept convincing corrections and state when no findings remain.

Assess each applicable dimension separately for each content type, including in mixed changes.
Apply intent, correctness and standards to all work, including plans and prose.

- **Intent.** Establish the intended outcome from the user's latest instructions, relevant exchanges, approved plans and existing task references.
  Flag missing, partial, incorrect or unrequested behavior and cite the relevant request or decision.
  Never invent requirements or require, request, create or recommend a specification document for review.
  Clarify only material ambiguity that the available evidence cannot resolve.
- **Correctness.** Check whether the evidence supports the claims and, where applicable, check integration, error paths and regressions.
- **Standards.** Find applicable repository guidance, including contributing guides and coding standards, and cite the file and rule for each violation.
  Repository conventions override generic heuristics.
  Skip issues already covered by automated enforcement.

#### Code and test changes only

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

For `co-review` and orchestration reviews, track findings by stable ID in a compact ledger.
Retain unresolved arguments, evidence and agreed resolutions through compaction.

1. **Open.** Mark findings `open` and return them to the author for verification and itemized responses.
   A clean first verdict closes immediately only if the author verifies and accepts it without edits.
2. **Respond.** Record `fixed-awaiting-review` or `rebutted-awaiting-response` as applicable.
   Send the ledger, responses and every edit since review, including unrequested changes, using the selected continuity.
3. **Recheck.** The reviewer inspects the current work for regressions and explicitly closes or contests each ID.
   Recheck conclusions affected by dependency changes.
   Return new and contested items to the same author and repeat.
4. **Close.** Require `closed-both-agreed` on every item, author acceptance of the final disposition and a reviewer verdict on the final state.
   Rebuttals need explicit reviewer acceptance.
   Silence, lower severity or a general “no blockers” leaves items open.
   Every later edit to reviewed work requires review of the affected final state using the chosen continuity.

### Supervisor sign-off

For co-implement, independently verify the task-owned diff and completion claims.
Return substantive defects and contestable choices to the same implementor and re-review until no blockers remain.

Only this mode lets the supervisor fix obvious, uncontested mistakes directly.
Verify and sign off if that resolves the last issue.
Otherwise tell the implementor about those edits in the next round.

### Protect ownership during review

- **Before review**, apply the [delegation rules](#delegation-rules) for ownership and baselines.
  Pause author edits until the round ends.
  Independent work may continue only on nonconflicting files and mutable resources.
- **After each round**, compare against the baseline, allowing for expected concurrent work.
  Undo only proven reviewer deltas.
  Preserve uncertain changes and resolve ownership before continuing.
  Never restore a repository-wide snapshot over concurrent work.
- **At a staging boundary**, a single writer may stage reviewed task-owned hunks when useful.
  Leave inseparable mixed changes unstaged.
  Parallel work requires a serialized staging or commit turn from the coordinator.

### Decisions and close-out

Continue autonomously while making progress.
Escalate only missing requirements, scope or consequential product decisions, or disagreements evidence cannot settle.
Present both positions and the open question, preserve sessions and leave the exchange unresolved.

Report outcome, accepted fixes and rebuttals, checks performed, limitations and runtime final response references concisely.
For mutual agreement include the final ledger and both participants' explicit dispositions.
