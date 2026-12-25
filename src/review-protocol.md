# Review protocol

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

## Review continuity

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

## Review brief

Supply the task, constraints, user-specified paths and scope, and task-owned changed files.
Include any author completion report as claims to verify.
Omit coordinator suspicions and inherited instructions.
Forward the user's review instructions intact, including additions or corrections in later rounds.
Apply requested checks alongside the baseline throughout the review, giving the user's scope and instructions precedence wherever they conflict.
Require an explicit verdict on each requested check, including any limits on verification.

### Invoking thread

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

### Review checks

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

## Evidence and responses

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

## Mutual-agreement loop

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

## Supervisor sign-off

For co-implement, independently verify the task-owned diff and completion claims.
Return substantive defects and contestable choices to the same implementor and re-review until no blockers remain.

Only this mode lets the supervisor fix obvious, uncontested mistakes directly.
Verify and sign off if that resolves the last issue.
Otherwise tell the implementor about those edits in the next round.

## Protect ownership during review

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

## Decisions and close-out

Continue autonomously while making progress.
Escalate only missing requirements, scope or consequential product decisions, or disagreements evidence cannot settle.
Present both positions and the open question, preserve sessions and leave the exchange unresolved.

Report outcome, accepted fixes and rebuttals, checks performed, limitations and runtime final response references concisely.
For mutual agreement include the final ledger and both participants' explicit dispositions.
