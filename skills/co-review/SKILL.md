---
name: co-review
description: Get an independent review of a plan, diff or task output in T3 Code and resolve findings with the reviewer until both agents agree.
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
---

# Resolve an independent review

You are the author and own fixes.
Use the [review protocol](#review-protocol) and its [mutual-agreement loop](#mutual-agreement-loop) with a child reviewer.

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

## 1. Configure before studying

Use the [child runtime](#child-runtime) to discover reviewers before studying the subject.
Apply [review continuity](#review-continuity) silently.
For continuous review, whether requested explicitly or selected by default, treat the user's `co-review` invocation as an explicit request to create and reuse one dedicated top-level T3 reviewer thread for this assignment.
Launch it in the first round without asking for thread permission, including when the invocation is part of an approved implementation assignment.
Resolve only missing reviewer settings under the [delegation rules](#delegation-rules).
Honor any approved orchestration decisions and return missing choices to the coordinator when delegated.

## 2. Brief and launch

Use the named subject or, by default, this conversation's work including relevant committed and uncommitted changes.
Reconstruct the goal and file list from context and cheap Git metadata without pre-reading code to seed the review.

Build the protocol's [review brief](#review-brief) with the user's review instructions and any original implementor report.
Include your own [invoking thread](#invoking-thread) link and the relevant conversation range in every launch and follow-up, for both dedicated threads and subagents.
Use one reviewer per round for all applicable checks.
Record the ownership boundary and pre-review baseline.
Launch the reviewer in normal mode with the no-repair instructions.

## 3. Review in parallel

Every round, including rechecks, start your own independent review as soon as you dispatch the reviewer to a subagent or dedicated thread.
Inspect the same baseline using the same scope, applicable [review checks](#review-checks) and user-requested criteria you gave the reviewer.
Keep the work unchanged.
Finish your review and record findings, evidence and verification limits before calling a wait tool, ending your turn or reading the reviewer's verdict, even if it arrives first.
Then follow the child runtime's wait and completion rules.

## 4. Resolve and report

Once both reviews finish, read the reviewer's final response and check for unintended edits.
Merge both sets of findings into the mutual-agreement ledger, combining duplicates and preserving disagreements.
Send author-only findings and their proposed or applied resolutions to the reviewer for explicit disposition, even after a clean reviewer verdict.
For the mutual-agreement loop, a clean first verdict requires both reviews to be clean and the work to be unchanged.
Run the mutual-agreement loop through final-state review, repeating the parallel review on every dispatch.
Apply the protocol's ownership rules throughout, including serialized staging.

For a standalone review, report the reviewer, checks by each participant and any staging alongside the protocol's required close-out.
Follow the user's commit-message convention for remediation and commit only when authorized.

When running inside an implementation assignment, resolve the review through mutual agreement before reporting that assignment complete.
Keep the protocol's close-out, ledger and reviewer coordination within the assignment.
Return the requested implementation report or a concrete blocker and honor the approved tracking and commit schedule.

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
