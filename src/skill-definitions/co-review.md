---
name: co-review
description: Request independent T3 Code review of a plan, diff or task output. Resolve findings with the reviewer until both agree on the final state.
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
metadata:
  author: Nojan Arman
  github: https://github.com/nOji
  version: "1.0.0"
---

# Resolve an independent review

You are the author.
You and one reviewer assess the same work independently each round.
You alone make fixes.

## 1. Configure before studying the subject

Discover reviewers through the [child runtime](#child-runtime).
Apply [review continuity](#review-continuity) silently and resolve only missing settings under the [delegation rules](#delegation-rules).
When delegated, honor approved orchestration decisions and return missing choices to the coordinator.

For continuous review, explicit or default, the invocation authorizes one dedicated top-level T3 reviewer thread.
Launch it in round one without asking again and reuse it for every recheck, including inside an approved implementation assignment.

## 2. Prepare each round

Use the named subject, otherwise this conversation's work across relevant commits and pending changes.
Derive the goal and file list from context and cheap Git metadata.
Leave code inspection until dispatch so your conclusions cannot seed the review.

Record ownership and the pre-review baseline.
Build the [review brief](#review-brief) with the user's instructions, any original implementor report and all applicable checks.
Include your [invoking thread](#invoking-thread) link and reading range on every launch and follow-up, whichever session type you use.
Dispatch one reviewer in normal mode with explicit no-repair instructions.

## 3. Review in parallel

On dispatch, immediately review the same baseline against the same scope, [review checks](#review-checks) and user criteria.
Keep the work unchanged.
**Record your findings, evidence and verification limits before waiting, ending the turn or reading the other verdict**, even if it arrives first.

Then follow the runtime's wait and completion rules.
Once both reviews finish, read the final response and check for unintended edits.

## 4. Resolve both sets of findings

If both first-round reviews are clean and the work is unchanged, verify and accept the verdict to close.
Otherwise merge duplicates in the [mutual-agreement loop](#mutual-agreement-loop) ledger and retain disagreements.
Send even findings only you raised, with proposed or applied resolutions, for explicit disposition.
Repeat steps 2 and 3 on every recheck until both agree on the final state.
Apply [review ownership](#protect-ownership-during-review) throughout, including serialized staging.

## 5. Report to the caller

For a standalone review, report the reviewer, checks by each participant and any staging alongside the protocol's required close-out.
Follow the user's commit-message convention for remediation and commit only when authorized.

When running inside an implementation assignment, resolve the review through mutual agreement before reporting that assignment complete.
Keep the protocol's close-out, ledger and reviewer coordination within the assignment.
Return the requested implementation report or a concrete blocker and honor the approved tracking and commit schedule.
