---
name: plan-ahead
description: Write a self-contained plan under plans/ for one session at a time, with an editable prompt for T3 Code orchestration.
compatibility: Plan authoring and manual execution are standalone. Delegated review and orchestration require T3 Code.
disable-model-invocation: true
---

# Write an execution plan

## Use the project's planning skill first

Before creating files, asking questions or exploring the implementation, check the current project for `init-plan` and `oneaff-plan`.
Look for `<name>/SKILL.md` in applicable project skill directories, including `.agents/skills/` and `.claude/skills/`, from the working directory up to the project root.
Include symlinks, ignore global installations and skip any alias of this skill.
Use the nearest match, preferring `init-plan` if both exist at the same level.
On a match, immediately read and follow that skill for the original request and stop using these instructions.
Use the rest of this skill only when neither project skill exists.

## Plan for a fresh agent

Start every new plan under `plans/todo/<plan-name>/`.
Create directories as needed.
Each session must fit one context window, including required reading, implementation and checks.
Assume the executor has the project and the plan, with no access to this conversation or planning skill.
Record every decision, dependency, constraint and fact needed to complete the work.
Finish with the handoff below and wait for the owner to choose the next step.

## Start with `discussion.md`

For a new plan, create `discussion.md` on the first turn before exploring the implementation or writing other plan files.
For an existing plan, continue in its current folder and preserve its history.
Only a fully specified mechanical task with no discussion may omit the record.

Speak to the owner in the language they use.
Write plan artifacts in English.
Quote the owner's brief and answers in English, translating faithfully when needed.
Preserve intent, certainty, conditions, emphasis, technical terms and ambiguity.
Keep the owner's words separate from your interpretation.

Update the discussion on every authoring turn, including the turn you ask a question or receive an answer.

- **The original brief** records the request and all requirements already settled by it.
- **Verified facts** record what you learned from the project and how it shaped the questions.
- **Question rounds** record each question by topic, your recommendation, the owner's quoted answer, what it settled or ruled out and the resulting decision numbers.
  Explain when an answer changes the direction of the plan.
- **Author decisions** record calls you made yourself, why they needed no question and any consequences discovered during authoring.
- **Closure** records any owner confirmation and gathers the rejected alternatives and reasons.

Keep the record chronological.
When an answer changes, append the reversal and mark the earlier answer superseded.
Every numbered decision in `plan.md` must trace back to this record when it exists.

## Settle decisions before writing sessions

Resolve product, design and architectural choices with the owner before assigning implementation.
For a settled design, author directly and ask any remaining focused questions inline.
When multiple open decisions affect the plan or the owner requests grilling, read and follow [grilling on GitHub](https://raw.githubusercontent.com/mattpocock/skills/refs/heads/main/skills/productivity/grilling/SKILL.md).
Wait for the owner to confirm shared understanding before proceeding from grilling to the plan.
Look up project facts directly or delegate research when authorized.

If a decision genuinely needs later evidence, assign it to a checkpoint with explicit blockers and name the sessions that depend on the answer.
Once settled, record the rule and its consequence in Section 6 and update the affected handoffs.

For grilling, co-review and orchestration, always use the linked GitHub instructions, even if a local copy is installed.
At the start of each workflow, resolve its repository's `main` to a commit and replace `refs/heads/main` in the raw URL with that SHA for the run.
Use the pinned instructions throughout the workflow.

## Files and lifecycle

Use lowercase kebab-case for plan folders and session slugs, with zero-padded session numbers.

```text
plans/todo/my-feature/
  discussion.md
  plan.md
  ORCHESTRATE.md
  session-01-schema.md
  session-02-server-contracts.md
  session-03-ui.md
```

For a short plan of roughly five sessions or fewer, the session sections can live in `plan.md`.
Keep any shared runbook or design material that spans sessions in the same folder.
Link siblings by filename so those links survive moves.
Keep the prompts in `plan.md` and `ORCHESTRATE.md` current with the plan's project-root-relative paths.

| Folder               | Plan status   | When to use it                                          |
| -------------------- | ------------- | ------------------------------------------------------- |
| `plans/todo/`        | `DRAFT`       | Every new plan, even if execution will start right away |
| `plans/in-progress/` | `IN PROGRESS` | From the start of the first session until all are done  |
| `plans/done/`        | `DONE`        | All sessions are done, including required checkpoints   |

Move the entire folder once per transition.
The first executor moves it before editing the session, and the final executor moves it when all sessions are `DONE`.
Use `git mv` for a fully tracked folder when staging is authorized.
Otherwise use a filesystem move, including for mixed or untracked contents and projects without Git.
Preserve unrelated changes and never overwrite an existing destination.
In the same step, update the plan status and prompts, find and repair references to the old path across the project and log the move.
Keep superseded plans in `plans/done/` with `Status: SUPERSEDED (was DONE)`.

## Anatomy of `plan.md`

Keep the following sections in order and retain the numbers when a section is empty.
Use absolute dates (`YYYY-MM-DD`).

### 1. Header

Give the title, a short description of the outcome, `Created:`, `Status:`, any branch constraints and relevant prerequisites.
Tell the reader to give a fresh agent exactly one session.
When present, cite `discussion.md` in a blockquote as the record of decisions and rejected alternatives.

### 2. Session plan

List every session and required human checkpoint in a valid sequential execution order.

| Session | Theme                      | Blockers  | Status  |
| ------- | -------------------------- | --------- | ------- |
| 1       | Define the contract        | None      | READY   |
| 2       | Migrate the first consumer | Session 1 | BLOCKED |
| 3       | Migrate the rest           | Session 2 | BLOCKED |

Declare actual prerequisites for each session and explain subtle dependencies.
Mark an unstarted session `READY` when all its blockers are `DONE` and `BLOCKED` otherwise.
Identify any sessions that could run in parallel safely, accounting for shared files, documentation, plan updates and mutable resources.
Keep the plan executable in order without parallel work or special orchestration tools.

### 3. Prompt template

Give the owner a copyable prompt with the real paths, adapting it for inline sessions.

> Read `plans/todo/my-feature/plan.md` and `plans/todo/my-feature/session-NN-<slug>.md` in full.
> Work on Session N only.
> Confirm its blockers are DONE and follow the plan's execution rules, including folder moves and status updates.
> Mark it WIP before implementation, meet its acceptance criteria and sync any affected documentation.
> Record the outcome, update dependent handoffs, the table and progress log, report any outstanding browser scenarios and stop.

For decision checkpoints, supply a separate prompt to gather the evidence, ask one question at a time with a recommendation and alternatives, and record the confirmed decisions without implementing code.

### 4. Goal

List the observable outcomes that define success for the people or systems affected.

### 5. Non-goals

Name plausible extensions explicitly excluded from the work.

### 6. Decisions already made

Number each settled rule and state its consequence, who resolved it and when.
Identify any reversal of a prior plan.
Treat these decisions as fixed.
If a decision proves impossible, report the conflict before changing direction.

### 7. Delegated decisions

For each unavoidable open decision, specify the responsible checkpoint, required evidence, options, recommendation and dependent sessions.
Record the resolution here and link it to the resulting numbered decision.

### 8. Current implementation facts

Date the survey and group verified facts by subsystem.
Name the files and symbols that establish the current behavior, contracts, constraints and hazards.
Treat line numbers as approximate and symbols as authoritative.
Label assumptions and assign confirmation to the first session that depends on each one.
When a decision depends on a library's behavior, establish what the installed version actually does.

### 9. Target architecture

Describe the resulting design, the boundaries between components and which source owns each contested fact.
Include a diagram when it clarifies the flow.

### 10. Required reading

List only existing material essential to every session, if any.
Put topic-specific references in the affected sessions.

### 11. Execution rules

Include the folder moves, executor obligations and browser handoff rules in the plan so executors can follow them without this skill.
Add the invariants specific to this work.
Follow applicable project and workspace instructions for routine checks and formatting.
Keep the plan focused on evidence specific to the requested outcomes.

### 12. Progress log

Append dated entries for session outcomes, checkpoints, owner sign-offs and lifecycle moves.

### 13. Deferred work and open questions

Record genuine out-of-scope work and its impact.
For structural debt, follow the project's established convention, using GitHub issues only where customary, appropriate and authorized.
Keep unmet requirements in the responsible session.

## Anatomy of a session

Use these sections in each `session-NN-<slug>.md` or inline equivalent.

1. **Header.** Give the session number, theme, `Status:` (`BLOCKED`, `READY`, `WIP` or `DONE`) and `Blockers:` (session numbers or `None`).
2. **Objective.** State what will be true when this session finishes.
3. **Context handoff.** Restate relevant decisions by number and text, implementation facts, contracts from prior sessions and reusable patterns.
   The executor must be able to work from `plan.md` and this session without reading other session files.
4. **Implementation details.** Number the concrete steps, identify files and symbols, name invariants and distinguish survey-time counts from stable facts.
   Include snippets only when the exact shape matters.
5. **Likely files.** List expected edits, deletions, regenerated files and affected documentation.
6. **Acceptance criteria.** Use checkboxes for observable outcomes and explain how to establish each one.
   Include documentation sync only where affected material exists or the task or project requires it.
   Assign outcomes that depend on later work to the first session that can demonstrate them.
7. **Browser scenarios.** When relevant, give the prerequisites, exact actions and expected results.
8. **Completion summary.** Leave space for the executor's dated account.

## Sizing and ordering sessions

- Group work by cohesive outcome and give a difficult subsystem its own session.
- Schedule shared infrastructure and schema changes before consumers.
  Preserve compatibility until consumers migrate.
- For repeated changes, pilot representative cases before the wider rollout.
  Include owner sign-off where required and declare it as a blocker for the rollout.
- Assign affected documentation and context updates to the session that changes the behavior.
  Name the relevant documents and order sessions that edit the same material.
  If there is nothing to sync, omit that work without creating documentation solely for the plan.
- Never collect documentation updates or plan closure in a separate final session.
  The last substantive session closes the plan.

## Executor obligations

1. Read `plan.md`, the assigned session and its required reading in full.
   Confirm every blocker is `DONE` before starting.
2. Apply the first move if needed and mark the session `WIP` in its header and the table before implementation.
3. Work only on this session, preserving unrelated changes.
   Recheck the survey facts you rely on and correct the plan when they differ.
   Commit only with explicit authorization.
4. Sync any affected documentation and context in this session.
   Follow project instructions and assess the session's acceptance criteria.
   Where the project gives no guidance, choose checks that demonstrate the requested outcomes.
   Tick only demonstrated outcomes and explain any partial or missing evidence.
5. Record the work by file and symbol, findings, deviations and reasons, survey corrections, reusable patterns and remaining work in the dated completion summary.
   Update later handoffs wherever inputs changed.
6. Update the session header, table and progress log together.
   Mark the session `DONE` when its required outcomes are met and mark newly unblocked sessions `READY` in both places.
   Otherwise record what remains and keep dependent sessions blocked.
7. Apply the final move if all sessions are `DONE`.
   Report the result and stop without starting another session.

## Browser handoff

Run relevant browser checks only when project rules permit them and you can set up and use the environment without the owner's help.
If the environment is unavailable, you need help or project rules reserve testing for the owner, continue the other work without pausing for setup.
Record each unrun scenario in the session and include it in your final response with the missing prerequisite, what the owner needs to do, exact steps and expected results.
Leave unrun checks unticked and carry outstanding scenarios into the final plan handoff.
These follow-ups do not block later sessions or plan closure unless the owner or project explicitly requires a passing result or sign-off.
A failure you observe remains a finding to resolve.

## Finish authoring

Once the plan and sessions are written or revised, read [the final response guide](references/final-response.md) in full before replying.
Use it to write or refresh `ORCHESTRATE.md` beside `plan.md`, present the session table and handle the owner's choice.
