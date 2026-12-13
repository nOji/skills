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

## Child runtime

Before child discovery or launch, look up `orchestrator_capabilities`, including deferred tools and MCP prefixes such as `mcp__t3-code__` or `mcp__t3_code__`.
Load its schema and attempt one direct call before concluding it is absent.
Use orchestrator tools on success, otherwise harness CLIs.
Keep that runtime for all launches, continuations and nested reviews you run.

### Orchestrator tools

Reuse the successful discovery response.
Offer only listed provider instances, models, options and runtime modes.
Use the corresponding tools from the same server under the host's routing and lifecycle rules.
Skip `harness-cli.md`, `codex.md` and `claude.md`.

| Operation | Tool use |
| --- | --- |
| New or fresh session | `delegate_task` with selected provider instance, model and options in `target`, `mode: "async"`, appropriate `role` and a self-contained minimal brief |
| Continue where permitted | `t3_thread_send` to the recorded `childThreadId` with the follow-up |
| Wait | Follow the returned `next` instruction and await completion notifications without polling |
| Result | Once settled, read the round's `summary` from `task_status` by `taskId` |
| Cancel | `task_cancel` by `taskId` |

Request `runtimeMode: "full-access"` when authorized and listed, otherwise report the narrower mode before launch.
Give each launch or continuation a unique `clientRequestId` stable across retries.
Record each session's `childThreadId` and each round's own `taskId` for conversation and result references.
Use only tool-managed run records.
Never create local run directories or export conversations, summaries, metadata or diagnostics.
Pending child runs delay completion.
A failed task, provider error in the summary or missing final summary constitutes process failure.

Check host restrictions before offering session continuity.
If the host requires a new `delegate_task` for every review or re-check, only fresh reviewer rounds are available.
If a requested mode or route is unavailable, explain the conflict and obtain a supported choice before launching the affected work.
Never silently change continuity, substitute a new author or bypass restrictions by switching runtimes.

### Harness CLIs

Read the adjacent `harness-cli.md` completely before running children.
Read only the adjacent parent guide matching the agent loading this skill, `codex.md` for Codex or `claude.md` for Claude Code.
Other parents use their native managed asynchronous process facility without either guide.

## 1. Agree on the run

Enumerate the requested series from the task documents without redefining tasks.
Resolve only missing dependencies, file and resource ownership, implementor settings including requested per-task overrides, scheduling, tracking, outcome-log and commit conventions.
Use runtime discovery and the delegation selection rules only for implementors and explicitly requested reviewers.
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
Both routes use the selected reviewer and mutual agreement.
If the host forbids resuming an implementor with a review request, propose the relayed route in the Review field.
If that conflicts with an explicit preference, explain the restriction and obtain a supported choice before confirmation.
Designate one author session for combined responses and cross-task fixes.

- Prefer resuming the original implementor with an installed, enabled `co-review` when the child can invoke it and run its reviewer.
  Check the actual child environment under the delegation rules without installing, rebuilding or reconfiguring anything.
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
- ⏳ **Wait / reads:** any child exit · quiet otherwise · plan/session documents + final reports

Approve this run and per-step local commits?

Use actual run settings.
Show requested coverage, reviewer settings, continuity and route only in the Review field.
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
Use minimal prompts with task-specific review assignments, ownership, shared-resource constraints and commit timing.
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
Where only bounded per-handle waits exist, cycle blocking waits across handles using lifecycle status alone.
Re-enter the wait on timeout or still-running status.
Never infer progress from files, Git, tracking documents, response existence or streams.
Avoid narration of unchanged status, elapsed time, edits or missing responses.

After each exit read only that run's final response or bounded failure diagnostic.
Update its record, dispatch newly ready work within the approved batch and resume waiting.
Apply these readiness rules:

- Start assigned individual reviews immediately after implementation while independent work continues.
- Start combined review only after all included implementations and prerequisite individual reviews finish.
- Proceed directly to finalization when no assigned review remains.
- Release dependent steps only after prerequisites finish reviews, tracking and required commits.

## 5. Run the assigned review

### Implementor-managed co-review

Resume the original implementor with the explicit skill invocation, task scope, selected reviewer harness, model, effort, speed and continuity.
Forward authorized access, concurrency constraints and commit restrictions as approved decisions.
The implementor owns fixes and rebuttals.
Keep the task in `reviewing` or `fixing` until its mutual-agreement report accounts for every finding and covers the final state.
Resume it for incomplete reports, including generic success claims with outstanding items.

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

## Delegation rules

Apply these rules across both [child runtime](#child-runtime) options, including continuations and nested delegation.

### 1. Select children

Retain discovery errors and briefly explain unavailable harnesses.
Authentication and catalog access cannot establish execution quota or model access.

Require explicit harness and model selections plus effort and speed wherever supported.
Reuse choices supplied by the user or an approved orchestration plan.
Ask only for missing choices and wait before launch.
Use a compact menu with display names, one line per harness, shortlisting large model families.
Never recommend defaults, infer choices from saved settings or switch selections independently.
If delegated, return missing decisions to the coordinator instead of waiting for interactive input.
Report any model substitution revealed by runtime metadata.

### 2. Preserve normal capabilities

Carry authorized full host access through all rounds and nested reviews, including local services, Docker and networking, without repeated approval questions.
Honor user restrictions and enforced host or organization policy.

Use the actual task directory.
For an assigned Git worktree, resolve its absolute path before delegation, launch and resume there, and include that absolute path and worktree instruction in every child prompt.
Require children to forward that path and instruction recursively unless the user assigns another worktree.

Preserve each child's normal identity, environment, login, configuration, system prompt, memory, context, compaction, session persistence, skills, plugins and integrations unless explicitly overridden.
Never promise unavailable integrations or assume the child inherits another product's settings or the parent's desktop tools.
Keep implementors and reviewers in normal agent mode with verification tools available.
Give reviewers explicit no-repair instructions and keep them out of plan mode.

### 3. Minimal prompts and explicit skills

Pass the user's task, any named task document and only missing execution context such as scope, reviewer assignment, approved settings, access, ownership and coordination limits.
Ask for extra report fields only when needed and otherwise absent.
Rely on normal instruction discovery.
Unless explicitly asked, never copy, summarize or add reminders about inherited base prompts, global or project instructions or conventions.

These invocation rules apply only when the workflow explicitly delegates a skill.
Ordinary child prompts must be usable without any installed skill.
When invoking a skill, begin the child's user prompt with its registered command, including any plugin namespace.
Keep the invocation in prompt text, never a shell command or model flag.

| Child | Example invocation | Discovery locations |
| --- | --- | --- |
| [Codex](https://learn.chatgpt.com/docs/build-skills) | `$co-review` or `[$co-review](/absolute/skills/co-review/SKILL.md)` | Ancestor `.agents/skills/`, `~/.agents/skills/`, configured plugins |
| [Claude Code](https://code.claude.com/docs/en/headless) | `/co-review <task and supplied choices>` | Applicable `.claude/skills/`, `~/.claude/skills/`, installed plugins |

Before offering this route, use existing listings then check relevant locations, symlinks and configuration.
Verify the actual child version can invoke the enabled entrypoint in this workspace.
Parent visibility or file existence alone is insufficient.
On loading failure, report it and use the workflow's embedded alternative.
Never install, enable or disguise an unavailable skill.
Forward approved reviewer settings, continuity and access as user decisions.
Invocation alone grants no permissions.

### 4. Run records and ownership

Keep separate runtime records for each task, role, round and nested review.
Pass prompts directly without prompt files.
Read only final responses or bounded failure diagnostics after exit, never streamed transcripts.

Capture content baselines before implementation and each reviewer round without dumping source into parent context.
Keep staged and unstaged changes separate, comparing an unborn repository's index against the empty tree.
Record untracked paths, types and SHA-256 content hashes in a NUL-safe manifest.
Retain the content needed for restoration because hashes cannot recover modified untracked files.

Preserve pre-existing and concurrent work.
Stage, revert or commit only proven task-owned deltas.
Never stage broadly with commands like `git add .` or `git add -A`.
Serialize all shared-index operations.

### 5. Sessions and continuations

Record the exact runtime session identifier for each task and role.
Never replace it, infer it from recency or use the parent's identifier.
Report an unrecoverable ID if this task's own metadata cannot establish it.

Retain the selected settings, permissions and workspace across rounds.
Follow the workflow's session choice.
Continue (resume) the recorded conversation to retain context.
When the workflow or the user's continuity choice calls for a fresh session, start a new conversation with the same settings, a self-contained brief and no prior context.

### 6. Failure and recovery

Treat failure, cancellation or a missing final response or required terminal result as process failure.
Inspect successful reports for task-level blockers, incomplete work or questions separately.
Keep a bounded round diagnostic in the runtime record without overwriting useful reports.

- Correct accidental access restrictions to the already-authorized settings and continue without asking again.
- Retry premature parent termination once through the proper managed facility.
- Allow one short delayed retry for transient capacity failures.
- Never retry in a loop for quota, authentication, policy or repeated capacity failures.
  Respect host denials and security controls.

In every workflow, preserve completed work, ledgers and resumable sessions.
Report the actual blocker and progress.
Offer another available harness before offering to take over yourself.
Wait for authorization to change harness or role.
A new harness needs a fresh brief because session IDs are not portable.
Cancel only by runtime task handle or verified task-specific process ID, never by broad process name.

In orchestration, stop new launches and settle active work before presenting blockers.

## Review protocol

Apply the calling workflow's roles and completion rule to the implementation, plan or other output under review.

| Workflow | Author | Reviewer | Coordinator | Completion |
| --- | --- | --- | --- | --- |
| co-implement | Child implementor | Parent | Parent | Supervisor sign-off |
| co-review | Parent | Child reviewer | Parent | Mutual agreement |
| orchestrate, relayed | Child implementor | Child reviewer | Orchestrator | Mutual agreement |
| orchestrate, delegated co-review | Original implementor running co-review | Its child reviewer | Orchestrator tracks completion | Mutual agreement |

The author owns fixes.
The reviewer assesses independently.
A separate coordinator faithfully relays reports and evidence, tracks resolution and leaves technical decisions to the participants.

### Review continuity

Before the first child reviewer launch, ask in plain text for any missing continuity choice alongside other missing reviewer settings.
Reuse approved choices, observe [child runtime](#child-runtime) restrictions and forward continuity to nested reviews.
Parent reviewers skip this choice.
Always continue the author session.

- **Continuous** keeps one reviewer session across rounds, retaining reasoning and usually reducing cost.
- **Fresh each round** limits anchoring by starting a new reviewer session each round.
  Supply the original brief, current ledger, author responses and fixes since the last round, and all unresolved objections.

Apply the choice throughout the exchange.
Preserve the author's session ID and every reviewer session ID.

### Review brief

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

### Evidence and responses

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

### Mutual-agreement loop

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

### Supervisor sign-off

For co-implement, independently verify the task-owned diff and completion claims.
Return substantive defects and contestable choices to the same implementor and re-review until no blockers remain.

Only this mode lets the supervisor fix obvious, uncontested mistakes directly.
Verify and sign off if that resolves the last issue.
Otherwise tell the implementor about those edits in the next round.

### Protect ownership during review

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

### Decisions and close-out

Continue autonomously while making progress.
Escalate only missing requirements, scope or consequential product decisions, or disagreements evidence cannot settle.
Present both positions and the open question, preserve sessions and leave the exchange unresolved.

Report outcome, accepted fixes and rebuttals, checks performed, limitations and runtime final response references concisely.
For mutual agreement include the final ledger and both participants' explicit dispositions.
