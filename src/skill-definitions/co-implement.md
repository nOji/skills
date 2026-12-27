---
name: co-implement
description: Work with one T3 collaborator across turns to investigate independently, settle decisions and review your changes together.
disable-model-invocation: true
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
metadata:
  author: Nojan Arman
  github: https://github.com/nOji
  version: "2.0.0"
---

# Co-implement across turns

Start only on explicit invocation or a direct request to co-implement.
Apply this workflow from that message through every subsequent user turn in this conversation until the user stops it.
You alone implement and fix the work.
One collaborator investigates with you and reviews your output.

At first dispatch, whether for investigation or review, use the [child runtime](#child-runtime) and [delegation rules](#delegation-rules) for selection, access, prompts and recovery.
Use a [dedicated thread](#dedicated-top-level-threads) the user designates or launch one, then reuse it for every phase and turn.
Verify a designated thread's identity, settings and checkout before use.
Instruct the collaborator to investigate and review only, with no edits, staging, commits or further delegation.

## 1. Route each user message

- **Stop or resume** as directed under [session control](#session-control).
- **Simple conversation or status** needs only a direct response.
  A bare activation enables the mode for the next task.
- **New instructions during work** update the current task.
  If the collaborator has yet to start, route the updated task below.
  Otherwise relay relevant changes immediately, steering an active run with `t3_thread_send` in `steer` mode or sending a follow-up when idle.
  Track the returned run and verify the collaborator addressed the update.
  Revisit affected decisions and reviews, preserving unaffected work.
- **An exact, mechanical change** with no meaningful choice of scope or method can go straight to implementation on any turn.
  If no collaborator exists yet, launch it for review.
  Switch to joint investigation if a decision emerges.
- **Everything else**, including substantive questions, planning and debugging, starts with parallel investigation.
  Take this route when uncertain.

## 2. Investigate in parallel

**Dispatch before doing your own research, lookup or planning.**
Do only the setup needed to dispatch.

Send the task, constraints, relevant decisions and source material.
Ask the collaborator to independently investigate the same question and scope, report evidence and uncertainties, and recommend what to do and how.

Immediately investigate the same scope yourself.
Record your conclusions and evidence before waiting, yielding or reading the other result, even if it arrives first.
Compare both completed assessments against the user's intent.

Proceed immediately if you agree on the material conclusions and approach.
Otherwise exchange evidence and counterarguments in the same thread until you resolve the differences.
Leave minor preferences to the author.
If evidence cannot resolve a consequential disagreement, present both positions and ask the user to decide before proceeding.
For an answer with no separate deliverable, skip to [reporting](#reporting).

## 3. Implement and review together

Capture the ownership baseline, make the changes yourself and verify the result.
Review each deliverable, including plans, prose and mechanical edits.
Scope review to this turn's work, relevant dependencies and prior conclusions affected by the changes.

1. Freeze the work under [review ownership](#protect-ownership-during-review).
   Send the collaborator a [review brief](#review-brief) with the applicable checks and [invoking thread](#invoking-thread) reading range every round.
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

Keep the active or stopped state, thread ID and link, approved settings, current run, decisions and open findings through compaction.
Recover them from this conversation's T3 records when needed.
A runtime wake-up continues its recorded run.
Finishing a task leaves the collaborator available for the next user turn.

- **Stop.** Disable the mode immediately, interrupt only the collaborator's owned active run, then settle the thread and retain its identity.
  Preserve completed work and finish outstanding tasks independently unless cancelled.
- **Resume.** Reuse the recorded thread even after a stop.
  Unsettle it if needed and supply relevant changes since the last exchange.
  Start a replacement only on an explicit request for a fresh thread.
- **Failure.** If supported recovery fails, preserve progress, report the blocker and wait for the user's choice before replacing the thread, changing providers or continuing alone.
