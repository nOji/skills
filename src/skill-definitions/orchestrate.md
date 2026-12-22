---
name: orchestrate
description: Coordinate a task series in T3 Code with an approved schedule, optional parallel work, opt-in reviews and authorized commits.
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
---

# Coordinate a task series

Coordinate the approved schedule, tracking, authorized commits and any review checkpoints assigned to you.
Children implement, verify, review and perform content-based ownership checks.
Never reason through implementation, decide technical findings or inspect source, tests, patches or produced artifacts, even after exit.
Read only governing instructions, task or plan documents, dependency and ownership records, session tracking, mechanical Git metadata and completed runs' final reports or bounded failure diagnostics.
Capture baselines mechanically without exposing content.

Follow the [child runtime](#child-runtime) and the [delegation rules](#delegation-rules).
Apply the embedded [review protocol](#review-protocol) only to reviews you coordinate directly.

## 1. Agree on the run

Enumerate the requested series from the task documents without redefining tasks.
Resolve only missing dependencies, file and resource ownership, implementor settings including requested per-task overrides, scheduling, tracking, outcome-log and commit conventions.
Plan one implementation subagent per task, launched with `delegate_task` after approval.
Resume that same subagent for any corrections, tracking or finalization.
Never create a top-level implementation thread or ask permission for one.

Leave product decisions to implementors unless needed to start the plan.
Keep successful discovery and configuration preservation silent.
Avoid inspecting, mentioning or asking about memory settings unless requested or needed to diagnose a specific launch failure.

**Coordinator-managed reviews default to OFF.**
Only a request addressed to you to coordinate review or a distinct review checkpoint in the schedule enables one.
Apply this separately to each task or combined checkpoint.
Ordinary verification, a reviewer preference or instructions inside an implementor's assignment never enable a coordinator-managed review.

**Propose local commits after each completed step, without pushes.**
Group each implementation with any coordinator-managed reviews assigned to it.
Tasks sharing a combined review form one step with a designated implementor as finalizer.
Obtain explicit approval through the confirmation below.
Preserve any no-commit instruction or other override until explicitly changed.

**Propose parallel execution where independence is plausible.**
Seek approval for the concrete schedule, accounting for shared files, generated output, databases, ports and other mutable resources.
Serialize conflicts or use project-supported separate resources.
Run sequentially when uncertain.
Within a combined step, obtain explicit approval for which completed implementations unlock later internal tasks.

Run through the requested series unless the user supplied intermediate batch boundaries.
Do not ask for a batch size by default.
Place stops between complete steps, keeping combined reviews and commits together.

## 2. Respect the assignment boundary

Pass the complete implementation prompt in the initial dispatch, including any embedded instructions such as `$co-review`.
Treat the assignment as one unit of work from dispatch to the implementor's final report.
Never split out a review prompt into a later turn, check whether a nested skill is available, choose or launch nested reviewers, track their progress, require their reports or take over on failure.
Handle a blocker returned by the implementor like any other assignment blocker.
If no separate checkpoint was requested, skip all reviewer configuration and proceed from implementation to finalization.

For a review assigned directly to you, settle coverage (all, selected tasks or combined checkpoints) and reviewer settings before confirmation.
Support different reviewers per task without assuming the implementor's model or widening coverage.
Apply [review continuity](#review-continuity), defaulting to fresh reviewer subagents without asking.
Check host restrictions and any required reviewer thread authorization under the [child runtime](#child-runtime).
Designate one author session for combined responses and cross-task fixes.
An explicit integration checkpoint can follow assignments with their own internal checks.
Never duplicate an embedded review.

## 3. Present the plan and get confirmation

Resolve missing choices first with a concise plain-text question separate from approval.
Confirm before launch.
Use exactly the following eight Markdown list fields, in this order, followed by one short plain-text confirmation question.
This is the required format, not an expandable example.
Keep the entire confirmation within 120 words, excluding link targets.
Do not add a heading, task table, introductory or closing narration, repeated model settings, or unrequested configuration details.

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
Reuse approval of this exact plan rather than asking again.

## 4. Execute the approved schedule

Maintain a compact record per task:

- Task scope, dependencies, owning step, file/resource ownership, and selected settings.
- Implementation subagent ID, task IDs and final response references.
- Only for your own review checkpoints, reviewer IDs, rounds, findings and dispositions.
- State: `waiting`, `implementing`, `reviewing`, `fixing`, `finalizing`, `done`, `blocked`, or `failed`.

Keep each assignment in `implementing` until it returns a complete result or a blocker.
Reserve `reviewing` and `fixing` for checkpoints you coordinate.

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
Then wait quietly for **any** active run to finish or for user steering, cancellation or status requests.
Follow the child runtime's wait and wake-up instructions for each run, including when a timeout requires yielding the turn.
Where only bounded blocking waits exist, cycle them across active handles using lifecycle status alone.
Never infer progress from files, Git, tracking documents, response existence or streams.
Avoid narration of unchanged status, elapsed time, edits or missing responses.

For subagents, wait for the assignment's final result under the [subagent rules](#subagents).
If a turn yields for a wake-up, keep waiting on the same assignment without investigating the pause, resuming the implementor or declaring failure.
Only after the round settles, read its final response or bounded failure diagnostic.
Update its record, dispatch newly ready work within the approved batch and resume waiting.
In the following steps, review always means a checkpoint you coordinate directly.

- Start assigned individual reviews immediately after implementation while independent work continues.
- Start combined review only after all included implementations and prerequisite individual reviews finish.
- Proceed directly to finalization when no assigned review remains.
- Release dependent steps only after prerequisites finish reviews, tracking and required commits.

## 5. Coordinate a requested review

Launch the selected reviewer with the embedded protocol's brief, task definition, ownership boundary and original implementor report.
Include the task-owned file list from the implementor and pass the no-repair instructions directly.
Neither child needs an installed review skill.
Pause author edits during review and delegate content checks.

Resume the same implementation subagent with findings and evidence for itemized responses, accepted fixes, supported rebuttals and a change list.
Update the ledger and relay the exchange through the mutual-agreement loop using the selected continuity.
Send even a clean initial verdict to the author for acceptance.
Require another review after any edit to reviewed work.
Never resolve an item yourself.
Finish only on documented mutual agreement.

## 6. Finalize and commit a step

Require a complete implementation report for each assignment and mutual agreement at any checkpoint you coordinate.
Block on outstanding findings at those checkpoints, incomplete assignments or unresolved decisions.
Confirm tracking from permitted records and reports.
Resume the responsible implementor to correct missing or inaccurate task tracking.
Never edit its task content or tracking yourself.
Bookkeeping outside the review subject may follow sign-off.
Re-review changes to reviewed work.

Record completed work, final response references and remaining verification or user actions in the agreed location.
Record review dispositions only for checkpoints you coordinated.

When commits are disabled, record the policy and skip staging and committing.
Otherwise keep the step in `finalizing` and serialize these follow-ups across all steps:

1. Resume the original implementor or grouped-step finalizer to stage and commit only proven step-owned changes under inherited conventions.
   Instruct the finalizer to preserve pre-existing work and other agents' changes, even in sequential runs.
2. Require an ownership summary and commit hash, or a confirmed no-change outcome without an empty commit.
   Block on uncertain ownership or commit failure.

Only then mark the step done, report briefly and dispatch newly ready work.

## 7. Boundaries, blockers and failures

At a batch boundary settle all active tasks and reviews.
Show a consolidated table of task status, outcome or blocker and applicable commit.
Include review status only for checkpoints you coordinated.
Link outcome records, identify next tasks and wait for user continuation before the next batch.

On a required decision or process failure stop new launches and let active independent sessions settle.
Record results, preserve sessions and apply delegation recovery rules.
Treat enforced denials, missing credentials and unavailable services as blockers.
Present unresolved questions to the user and resume the same affected session after an answer.
Never skip blocked tasks, proceed with dependents or take over implementation or review.
