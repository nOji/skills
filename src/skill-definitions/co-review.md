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
Apply [review continuity](#review-continuity) silently, defaulting to a fresh subagent each round.
Resolve only missing reviewer settings under the [delegation rules](#delegation-rules).
Honor any approved orchestration decisions and return missing choices to the coordinator when delegated.

## 2. Brief and launch

Use the named subject or, by default, this conversation's work including relevant committed and uncommitted changes.
Reconstruct the goal and file list from context and cheap Git metadata without pre-reading code to seed the review.

Build the protocol's [review brief](#review-brief) with the invoking thread link, the user's review instructions and any original implementor report.
Use one reviewer per round for all applicable checks.
Record the ownership boundary and pre-review baseline.
Launch the reviewer in normal mode with the no-repair instructions.

## 3. Resolve and report

Wait for the reviewer round to finish, read its final response and check for unintended edits.
Now inspect the work and run the mutual-agreement loop through final-state review.
Apply the protocol's ownership rules throughout, including serialized staging.

For a standalone review, report the reviewer, checks by each participant and any staging alongside the protocol's required close-out.
Follow the user's commit-message convention for remediation and commit only when authorized.

When running inside an implementation assignment, resolve the review through mutual agreement before reporting that assignment complete.
Keep the protocol's close-out, ledger and reviewer coordination within the assignment.
Return the requested implementation report or a concrete blocker and honor the approved tracking and commit schedule.
