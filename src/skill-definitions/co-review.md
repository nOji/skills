---
name: co-review
description: Get an independent review of a plan, diff or task output in T3 Code and resolve findings with the reviewer until both agents agree.
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
---

# Resolve an independent review

You are the author and own fixes.
Use the [review protocol](#review-protocol) and its [mutual-agreement loop](#mutual-agreement-loop) with a child reviewer.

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
