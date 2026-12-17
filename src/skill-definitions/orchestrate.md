---
name: orchestrate
description: Run an existing task series through Codex or Claude Code with an approved dependency schedule, optional parallel execution, opt-in reviews, and commits after completed steps.
---

# Coordinate a task series

Coordinate the approved schedule, review exchanges, tracking and authorized commits.
Children implement, verify, review and perform content-based ownership checks.
Never reason through implementation, decide technical findings or inspect source, tests, patches or produced artifacts, even after exit.
Read only governing instructions, task or plan documents, dependency and ownership records, session tracking, mechanical Git metadata and completed runs' final reports or bounded failure diagnostics.
Capture baselines mechanically without exposing content.

Choose the [child runtime](#child-runtime) and follow the [delegation rules](#delegation-rules).
Apply the embedded [review protocol](#review-protocol) only to requested reviews.

## 1. Agree on the run

Enumerate the requested series from the task documents without redefining tasks.
Resolve only missing dependencies, file and resource ownership, implementor settings including requested per-task overrides, scheduling, tracking, outcome-log and commit conventions.
Use runtime discovery and the delegation selection rules only for implementors and explicitly requested reviewers.
Keep one continuous implementor session per task through fixes, tracking and finalization.
In T3, use `t3_thread_launch` for each implementor from the first round, even with fresh reviewers or reviews off.
Obtain any missing thread permission before dispatch.
Leave product decisions to implementors unless needed to start the plan.
Keep successful discovery and configuration preservation silent.
Avoid inspecting, mentioning or asking about memory settings unless requested or needed to diagnose a specific launch failure.

**Reviews default to OFF.**
Only an explicit request for this run or a review checkpoint in the requested series enables review.
Ordinary verification, generic guidance, installed skills and implementor choices confer no review authorization.
When off, skip reviewer discovery, questions, suggestions, skill checks and launches.
When requested, settle coverage (all, selected tasks or combined checkpoints), reviewer settings and continuity before confirmation.
Support different reviewers per task without assuming the implementor's model or widening coverage.

**Propose local commits after each completed step, without pushes.**
Group each implementation with its assigned reviews.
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

## 2. Select the review route

For requested reviews only, check host restrictions before confirmation and honor explicit route preferences.
Use the user's task-specific choice of continuous or fresh review, then applicable standing instructions, including system prompts.
Ask if neither settles the choice.
If the selected mode is unavailable, obtain a new choice before dispatch.
Both routes use the selected reviewer and mutual agreement.
Propose the relayed route if the host forbids the follow-up or the implementor cannot run the selected reviewer with the approved continuity.
In T3, relay continuous reviews yourself unless the host explicitly supports waiting through the implementor's separate reviewer thread and subsequent wake-ups to its final report.
If relaying conflicts with an explicit route preference, explain the restriction and obtain a supported choice before confirmation.
For continuous T3 review, whoever manages review must use `t3_thread_launch` once per review assignment and send every recheck to that same top-level thread.
Use `delegate_task` for fresh T3 reviewers only.
Passing prior findings to a new reviewer still counts as fresh review.
Designate one author session for combined responses and cross-task fixes.

- Prefer resuming the original implementor with `co-review` only when it can run its reviewer and you can wait for the full exchange.
  For a GitHub workflow supplied in the approved prompt, skip installed skill discovery and forward its literal command and pinned URL.
  Otherwise check the installed entrypoint in the actual child environment under the delegation rules.
- Otherwise relay the exchange yourself using the embedded protocol.
  This route works with only `orchestrate` installed.

## 3. Present the plan and get confirmation

Resolve missing choices first with a concise plain-text question separate from approval.
Confirm before launch.
Use exactly the following eight Markdown list fields, in this order, followed by one short plain-text confirmation question.
This is the required format, not an expandable example.
Keep the entire confirmation within 120 words, excluding link targets.
Do not add a heading, task table, introductory or closing narration, repeated model settings, or unrequested configuration details.

- 🎯 **Scope:** <plan link> · <requested task range>
- 📁 **Workspace:** <absolute path>
- 🤖 **Implementor:** <harness/model> · <effort> · <speed>
- 🔍 **Review:** OFF · not requested
- 🔀 **Schedule / stop:** <dependency order or parallel groups> · <stopping boundary>
- 💾 **Commit:** each completed step · no pushes
- 🔓 **Access:** <full host or requested restrictions>
- ⏳ **Wait / reads:** any round completion · quiet otherwise · plan/session documents + final reports

Approve this run and per-step local commits?

Use actual run settings.
Show review coverage, reviewer settings, reviewer continuity and review route only in the Review field.
For T3, specify new threads in the corresponding Implementor and Review fields and include any missing thread creation request in the confirmation question.
Adapt the Commit field and question to an explicit commit-policy override.
Keep complete task names, per-task overrides, grouped-step finalizers, and shared-resource constraints in the orchestration record.
Link that record from the relevant field when the settings cannot fit.
Use the established tracking location or the selected runtime's run records for that record.
If higher-priority instructions require an approval-source explanation, append only one short sentence and include it in the same word limit.
Reuse approval of this exact plan rather than asking again.

## 4. Execute the approved schedule

Maintain a compact record per task:

- Task scope, dependencies, owning step, file/resource ownership, and selected settings.
- Implementor session identifier and, when applicable, every reviewer session identifier.
- Review route, round, finding ledger or delegated review report, and final response references.
- State: `waiting`, `implementing`, `reviewing`, `fixing`, `finalizing`, `done`, `blocked`, or `failed`.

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

After each round read only that run's final response or bounded failure diagnostic.
Update its record, dispatch newly ready work within the approved batch and resume waiting.
Apply these readiness rules:

- Start assigned individual reviews immediately after implementation while independent work continues.
- Start combined review only after all included implementations and prerequisite individual reviews finish.
- Proceed directly to finalization when no assigned review remains.
- Release dependent steps only after prerequisites finish reviews, tracking and required commits.

## 5. Run the assigned review

### Implementor-managed co-review

Resume the original implementor with the explicit skill invocation, task scope, selected reviewer harness, model, effort, speed and continuity.
Use the approved review prompt verbatim after substitution, starting with `$co-review` for the GitHub workflow.
Forward any explicit request for a reviewer thread along with approved access, concurrency constraints and commit restrictions.
The implementor owns fixes and rebuttals.
Keep the task in `reviewing` or `fixing` until its mutual-agreement report accounts for every finding and covers the final state.
A turn that yields pending a reviewer wake-up is interim.
Only resume the implementor for an incomplete final report, including a generic success claim with outstanding items, once the exchange has settled.

If the skill fails to load, preserve the work and report the failure.
Relay with the same reviewer selection unless that conflicts with an explicit route preference, in which case resolve the choice first.
Use failure recovery for harness, model, access or quota errors instead of changing routes.

### Orchestrator-mediated review

Launch the selected reviewer with the embedded protocol's brief, task definition, ownership boundary and original implementor report.
Include the task-owned file list from the implementor and pass the no-repair instructions directly.
Neither child needs an installed review skill.
Pause author edits during review and delegate content checks.

Relay findings and evidence to the same author for itemized responses, accepted fixes, supported rebuttals and a change list.
Update the ledger and relay the exchange through the mutual-agreement loop using the selected continuity.
Send even a clean initial verdict to the author for acceptance.
Require another review after any edit to reviewed work.
Never resolve an item yourself.
Finish only on documented mutual agreement.

## 6. Finalize and commit a step

Require complete implementation and assigned review reports for every task, with no outstanding findings, blockers or user decisions.
Confirm tracking from permitted records and reports.
Resume the responsible implementor to correct missing or inaccurate task tracking.
Never edit its task content or tracking yourself.
Bookkeeping outside the review subject may follow sign-off.
Re-review changes to reviewed work.

Record completed work, review disposition, final response references and remaining verification or user actions in the agreed location.
Distinguish unreviewed implementor claims from reviewed conclusions.

When commits are disabled, record the policy and skip staging and committing.
Otherwise keep the step in `finalizing` and serialize these follow-ups across all steps:

1. Resume the original implementor or grouped-step finalizer to stage and commit only proven step-owned changes under inherited conventions.
   Instruct the finalizer to preserve pre-existing work and other agents' changes, even in sequential runs.
2. Require an ownership summary and commit hash, or a confirmed no-change outcome without an empty commit.
   Block on uncertain ownership or commit failure.

Only then mark the step done, report briefly and dispatch newly ready work.

## 7. Boundaries, blockers and failures

At a batch boundary settle all active tasks and reviews.
Show a consolidated table of task status, review status, outcome or blocker and applicable commit.
Link outcome records, identify next tasks and wait for user continuation before the next batch.

On a required decision or process failure stop new launches and let active independent sessions settle.
Record results, preserve sessions and apply delegation recovery rules.
Treat enforced denials, missing credentials and unavailable services as blockers.
Present unresolved questions to the user and resume the same affected session after an answer.
Never skip blocked tasks, proceed with dependents or take over implementation or review.
