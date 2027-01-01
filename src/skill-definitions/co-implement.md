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
