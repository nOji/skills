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
Otherwise default to **fresh each round** without asking, even when asking for missing model settings.
Forward the resolved mode and any explicit thread request to nested reviews.

- **Fresh each round** starts a new review subagent for every round, including rechecks.
  Supply the original brief, prior findings, current ledger, author responses, fixes since the last round and unresolved objections.
- **Continuous** means keep the same reviewer session for this assignment.
  Treat “keep the same reviewer” as a continuous request and follow the [child runtime](#child-runtime) without reconfirming it.

Apply the choice throughout the exchange.
Preserve the author's session ID and every reviewer session ID.

## Review brief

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

## Evidence and responses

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
