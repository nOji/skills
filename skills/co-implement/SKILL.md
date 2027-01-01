---
name: co-implement
description: Investigate with a T3 collaborator across turns, settle decisions and get independent review of your changes.
disable-model-invocation: true
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
metadata:
  author: Nojan Arman
  github: https://github.com/nOji
  version: "3.1.0"
---

# Co-implement across turns

Start only on explicit invocation or a direct request to co-implement.
Apply this workflow from that message through every subsequent user turn in this conversation until the user stops it.
You alone implement and fix the work.
Keep one investigation collaborator across turns.

At first dispatch, whether for investigation or review, use the [child runtime](#child-runtime) and [delegation rules](#delegation-rules) for selection, access, prompts and recovery.
Use the same approved settings for reviewers unless the user specifies separate settings.
Instruct all children to investigate or review only, with no edits, staging, commits or further delegation.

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

## 1. Route each user message

- **Stop or resume** as directed under [session control](#session-control).
- **Simple conversation or status** needs only a direct response.
  A bare activation enables the mode for the next task.
- **New instructions during work** update the current task.
  If no child is active, route the updated task below.
  Otherwise steer the active child immediately with `t3_thread_send` in `steer` mode.
  Track the returned run and verify the child addressed the update.
  Revisit affected decisions and reviews, preserving unaffected work.
- **An exact, mechanical change** with no meaningful choice of scope or method can go straight to implementation on any turn.
  Switch to joint investigation if a decision emerges.
- **Everything else**, including substantive questions, planning and debugging, starts with parallel investigation.
  Take this route when uncertain.

## 2. Investigate in parallel

**Dispatch before doing your own research, lookup or planning.**
Do only the setup needed to dispatch.

Launch the collaborator on first investigation and [keep the same child](#keep-the-same-child) for later investigations.
Send the task, constraints, relevant decisions and source material.
Ask the collaborator to independently investigate the same question and scope, report evidence and uncertainties, and recommend what to do and how.

Immediately investigate the same scope yourself.
Record your conclusions and evidence before waiting, yielding or reading the other result, even if it arrives first.
Compare both completed assessments against the user's intent.

Proceed immediately if you agree on the material conclusions and approach.
Otherwise exchange evidence and counterarguments with the same child until you resolve the differences.
Leave minor preferences to the author.
If evidence cannot resolve a consequential disagreement, present both positions and ask the user to decide before proceeding.
For an answer with no separate deliverable, skip to [reporting](#reporting).

## 3. Implement and review together

Capture the ownership baseline, make the changes yourself and verify the result.
Review each deliverable, including plans, prose and mechanical edits.
Scope review to this turn's work, relevant dependencies and prior conclusions affected by the changes.

1. Freeze the work under [review ownership](#protect-ownership-during-review).
   Apply [review continuity](#review-continuity) independently of investigation.
   For explicit continuous review, use the investigation collaborator, launching it if needed.
   Send each reviewer a [review brief](#review-brief) with the applicable checks and [invoking thread](#invoking-thread) reading range every round.
   Supply the instructions directly without naming or requiring another skill.
2. Independently review the same baseline in parallel using the same [checks](#review-checks).
   Record findings, evidence and limits before waiting, yielding or reading the verdict.
   Verify the work stayed unchanged.
3. Apply the [mutual-agreement loop](#mutual-agreement-loop) to both sets of findings, including your own.
   Repeat the parallel review for corrections and contested findings until both accept the final state.

## Reporting

On every collaborative turn, give the outcome and verification limits.
Briefly explain what the collaboration changed or confirmed and how any debate shaped the decision or answer.
Keep routine exchanges and the ledger internal unless requested.
Follow the user's commit-message convention and commit only when authorized.

## Session control

Keep the active or stopped state, each child’s `childThreadId`, role and link, approved settings, current run, decisions and open findings through compaction.
Recover them from this conversation's T3 records when needed.
A runtime wake-up continues its recorded run.
Finishing a task leaves the collaborator available for the next user turn.

- **Stop.** Disable the mode immediately, cancel only the active investigation or review round and retain its `childThreadId`.
  Preserve completed work and finish outstanding tasks independently unless cancelled.
- **Resume.** Resume interrupted work with its recorded child, supplying relevant changes since the last exchange.
  Replace the investigation collaborator only on explicit request.
  Apply review continuity to each new round.
- **Failure.** If supported recovery fails, preserve progress, report the blocker and wait for the user's choice before replacing the collaborator, changing providers or continuing alone.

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

## Review protocol

Choose the row for the workflow that owns this review, whether the subject is a plan, implementation or other output.

| Workflow | Author | Reviewer | Coordinator | Completion |
| --- | --- | --- | --- | --- |
| co-implement | Parent | Fresh reviewer or explicitly retained collaborator | Parent | Mutual agreement |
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

For each review, use the first explicit continuity choice in the current request, approved plan or standing instructions, in that order.
Otherwise silently launch a fresh reviewer subagent every round, including rechecks.
Apply this default to standalone and embedded reviews, coordinator checkpoints and `co-implement` reviews, even when asking about model settings.

For continuous review (“keep the same reviewer”), [keep the same child](#keep-the-same-child) from round one through agreement.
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

Track findings by stable ID in a compact ledger.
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

- For `co-implement`, follow its reporting instructions and keep the ledger internal unless requested.
- For other workflows, report outcome, accepted fixes and rebuttals, checks performed, limitations and runtime final response references concisely.
  Include the final ledger and both participants' explicit dispositions.
