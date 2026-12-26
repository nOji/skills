---
name: orchestrate
description: Coordinate a task series in T3 Code with an approved schedule, optional parallel work, opt-in reviews and authorized commits.
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
metadata:
  author: Nojan Arman
  github: https://github.com/nOji
  version: "1.0.0"
---

# Coordinate a task series

Own the approved schedule, tracking, commit coordination and assigned review checkpoints.
Children own implementation, verification, technical judgment and content-based ownership checks.

**Read only** governing instructions, task or plan documents, dependency and ownership records, session tracking, mechanical Git metadata and completed runs' final reports or bounded failure diagnostics.
Capture baselines mechanically without exposing content.
Never inspect source, tests, patches or produced artifacts, reason through implementation or decide findings, even after exit.

Follow the [child runtime](#child-runtime) and the [delegation rules](#delegation-rules).
Apply the embedded [review protocol](#review-protocol) only to reviews you coordinate directly.

## 1. Agree on the run

Enumerate tasks as defined in the requested series.
Resolve only gaps in dependencies, file and resource ownership, implementor settings and requested overrides, scheduling, tracking, outcome logs and commit conventions.
Leave product decisions to implementors unless needed to start.
Keep successful discovery and configuration preservation silent.
Discuss or inspect memory settings only on request or to diagnose a specific launch failure.

- **Assignment.** Plan one implementation subagent per task via `delegate_task` after approval.
  Resume it for all corrections, tracking and finalization.
  Never create or request a top-level implementation thread.
- **Step.** Group each task with its assigned coordinator reviews.
  Tasks sharing a combined review form one step with a designated implementor as finalizer.
  Get explicit approval for which completions unlock later tasks inside that step.
- **Commits.** Propose local commits per completed step without pushes.
  Obtain explicit approval in step 3 and preserve overrides, including no-commit decisions, until explicitly changed.
- **Schedule.** Propose concrete parallel groups where independence is plausible.
  Account for shared files, generated output, databases, ports and other mutable resources.
  Serialize conflicts or use project-supported separate resources.
  Run sequentially when uncertain.
- **Stops.** Cover the full requested series unless the user supplied intermediate batch boundaries.
  Skip batch-size questions by default.
  Stop only between complete steps so combined reviews and commits stay together.

## 2. Identify who owns each review

**Coordinator review defaults to OFF** for each task or combined checkpoint.
Only a review request addressed to you as coordinator or a distinct scheduled review checkpoint enables it.
Verification, reviewer preferences and embedded instructions alone leave it off.

### Inside the assignment

Send the complete implementation prompt on first dispatch, including embedded instructions such as `$co-review`.
Treat everything through the implementor's final report as one assignment.
The implementor owns nested skill availability, reviewer selection, dispatch, progress, reports and recovery.
Never split off the review into a later turn, manage or duplicate it, require nested reports or take over on failure.
Handle a returned blocker like any assignment blocker.
Without a separate checkpoint, skip reviewer configuration and go straight from implementation to finalization.

### Assigned to the coordinator

Before confirmation, settle coverage (all, selected tasks or combined checkpoints) and reviewer settings.
Allow per-task reviewers without assuming the implementor's model or widening coverage.
Apply [review continuity](#review-continuity) silently, defaulting to fresh subagents.
Check host restrictions and any needed thread permission under the [child runtime](#child-runtime).
Designate one author session for combined responses and cross-task fixes.
An explicit integration checkpoint may follow internally reviewed assignments.

## 3. Present the plan and get confirmation

If the user already approved this exact plan, skip to step 4.
Otherwise resolve missing choices first in a separate concise plain-text question.
Before launch send exactly these eight Markdown fields in order and one short plain-text confirmation question, within 120 words excluding link targets.
Omit headings, task tables, narration, repeated settings and unrequested configuration.

- 🎯 **Scope:** <plan link> · <requested task range>
- 📁 **Workspace:** <absolute path>
- 🤖 **Implementor:** <provider/model> · <effort> · <speed>
- 🔍 **Coordinator review:** OFF
- 🔀 **Schedule / stop:** <dependency order or parallel groups> · <stopping boundary>
- 💾 **Commit:** each completed step · no pushes
- 🔓 **Access:** <full host or requested restrictions>
- ⏳ **Wait / reads:** any round completion · quiet otherwise · plan/session documents + final reports

Approve this run and per-step local commits?

Use actual run settings.
Show only reviews assigned directly to you in Coordinator review.
Leave it OFF for an implementation prompt with embedded review instructions alone.
When enabled, include coverage, reviewer settings, continuity and any dedicated reviewer thread there.
Include any missing reviewer thread request in the confirmation question.

Adapt the Commit field and question to an explicit commit-policy override.
Keep complete task names, per-task overrides, grouped-step finalizers, and shared-resource constraints in the orchestration record.
Link that record from the relevant field when the settings cannot fit.
Use the established tracking location or T3 run records for that record.
If higher-priority instructions require an approval-source explanation, append only one short sentence and include it in the same word limit.

## 4. Execute the approved schedule

### Record each task

- Task scope, dependencies, owning step, file/resource ownership, and selected settings.
- Implementation subagent ID, task IDs and final response references.
- Only for your own review checkpoints, reviewer IDs, rounds, findings and dispositions.
- State: `waiting`, `implementing`, `reviewing`, `fixing`, `finalizing`, `done`, `blocked`, or `failed`.

Keep each assignment in `implementing` until it returns a complete result or a blocker.
Reserve `reviewing` and `fixing` for checkpoints you coordinate.

### Dispatch ready work

Capture ownership baselines before launches, using one initial batch boundary with distinct ownership records for simultaneous tasks.
Use the approved assignment template verbatim when supplied, filling its placeholders and adding only required coordination constraints.
Otherwise give the task document, assigned session and only missing execution context.
Do not restate plan instructions or describe other sessions.
For concurrent work include:

> Other tasks are running in this checkout.
> Preserve unrelated changes, including their staging state.
> Never stage or commit them.
> Stay within your ownership and report overlaps so conflicting phases can be serialized.
> Wait for your commit turn even if normal instructions suggest committing immediately.

Serialize shared tracking writes and index operations.
All implementors must wait for their authorized commit turn.

Dispatch all ready work asynchronously.

### Wait for any completion

Wait quietly for **any** active run to finish or for user steering, cancellation or status requests.
Follow the child runtime's wait and wake-up instructions for each run, including when a timeout requires yielding the turn.
Where only bounded blocking waits exist, cycle them across active handles using lifecycle status alone.
Never infer progress from files, Git, tracking documents, response existence or streams.
Avoid narration of unchanged status, elapsed time, edits or missing responses.

For subagents, wait for the assignment's final result under the [subagent rules](#subagents).
If a turn yields for a wake-up, keep waiting on the same assignment without investigating the pause, resuming the implementor or declaring failure.
Only after the round settles, read its final response or bounded failure diagnostic.
Update its record, dispatch newly ready work within the approved batch and resume waiting.

### Release work by dependency

From here, review means only a checkpoint assigned to you.

- Start assigned individual reviews immediately after implementation while independent work continues.
- Start combined review only after all included implementations and prerequisite individual reviews finish.
- Proceed directly to finalization when no assigned review remains.
- Release dependent steps only after prerequisites finish reviews, tracking and required commits.

## 5. Coordinate a requested review

1. Pause author edits and delegate content checks.
   Give the selected reviewer the protocol's [brief](#review-brief), task definition, ownership boundary, original implementor report, implementor's task-owned file list and direct no-repair instructions.
   Neither child needs an installed review skill.
2. Resume the same implementation subagent with findings and evidence.
   Require itemized responses, accepted fixes, supported rebuttals and a change list.
   Send even a clean first verdict for author acceptance.
3. Maintain the ledger and relay the [mutual-agreement loop](#mutual-agreement-loop) using the chosen continuity.
   Require review after every edit to reviewed work.
   Leave decisions to the participants and finish only with documented mutual agreement.

## 6. Finalize and commit a step

Keep the step open until all three conditions hold.

- Every assignment has a complete implementation report and all required decisions are resolved.
- Every assigned review has mutual agreement with no open findings.
  Bookkeeping outside the review subject may follow sign-off.
  Re-review any change to reviewed work.
- Tracking is accurate according to permitted records and reports.
  Resume the responsible implementor for corrections.
  Never edit its task content or tracking yourself.

Record completed work, final response references and remaining verification or user actions in the agreed location.
Include dispositions only for reviews you coordinated.

When commits are disabled, record the policy and skip staging and committing.
Otherwise keep the step in `finalizing` and serialize these follow-ups across all steps:

1. Resume the original implementor or grouped-step finalizer to stage and commit only proven step-owned changes under inherited conventions.
   Instruct the finalizer to preserve pre-existing work and other agents' changes, even in sequential runs.
2. Require an ownership summary and commit hash, or a confirmed no-change outcome without an empty commit.
   Block on uncertain ownership or commit failure.

Only then mark the step done, report briefly and dispatch newly ready work.

## 7. Boundaries, blockers and failures

**Batch boundary.** Settle all active tasks and reviews.
Show a consolidated table of task status, outcome or blocker and applicable commit.
Include review status only for checkpoints you coordinated.
Link outcome records, identify next tasks and wait for user continuation before the next batch.

**Required decision or process failure.** Stop new launches and let active independent sessions settle.
Record results, preserve sessions and apply delegation recovery rules.
Treat enforced denials, missing credentials and unavailable services as blockers.
Present unresolved questions to the user and resume the same affected session after an answer.
Never skip blocked tasks, proceed with dependents or take over implementation or review.
