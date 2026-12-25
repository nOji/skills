# Review protocol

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

## Review continuity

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

## Review brief

Build a self-contained brief for each new reviewer.
For a returning reviewer, send only the follow-up with updated context, required thread references and the reading range.

1. Give the task, constraints, user paths and scope, and task-owned changed files.
   Frame any author completion report as claims to verify.
   Omit coordinator suspicions and inherited instructions.
2. Forward the user's review instructions intact, including later additions and corrections.
   Apply them alongside the baseline throughout, giving user scope and instructions precedence on conflicts.
   Require a verdict and verification limits for every requested check.
3. Include [conversation context](#invoking-thread) and the applicable [review checks](#review-checks), even for reviewers without this skill.

### Invoking thread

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

### Review checks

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

### Code and test changes only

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

## Supervisor sign-off

For co-implement, independently verify the task-owned diff and completion claims.
Return substantive defects and contestable choices to the same implementor and re-review until no blockers remain.

Only this mode lets the supervisor fix obvious, uncontested mistakes directly.
Verify and sign off if that resolves the last issue.
Otherwise tell the implementor about those edits in the next round.

## Protect ownership during review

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

## Decisions and close-out

Continue autonomously while making progress.
Escalate only missing requirements, scope or consequential product decisions, or disagreements evidence cannot settle.
Present both positions and the open question, preserve sessions and leave the exchange unresolved.

Report outcome, accepted fixes and rebuttals, checks performed, limitations and runtime final response references concisely.
For mutual agreement include the final ledger and both participants' explicit dispositions.
