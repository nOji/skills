# Hand off the plan

## 1. Prepare one editable prompt

Write or refresh `ORCHESTRATE.md` beside `plan.md`, even for inline plans.
Make the entire file copyable.
Supply the absolute checkout root, project-relative plan path, schedule and editable model settings.
Preserve owner choices when refreshing.
Writing or reading the prompt grants no permission to run it.

### Roles and settings

Use explicit owner choices first, then applicable standing instructions.
Authoring needs no provider lookup.
Suggest only supported settings from known T3 Code providers and mark unknowns as placeholders.
Never invent models or silently substitute settings.

| Role | Editable suggestion where supported |
| --- | --- |
| Plan reviewer, outside the orchestration prompt | Independent reviewer, high effort |
| Implementer | Capable model, medium effort |
| Implementation reviewer | Independent reviewer, medium effort |
| Orchestrator, the model for starting the thread | Lightweight model, low effort |

Suggest normal speed, with fast optional for the coordinator.
Before delegation, verify requested roles against `orchestrator_capabilities`.
Resolve missing or unavailable selections with the owner and confirm outstanding settings before launch.

### Put review instructions with their owner

Preserve the owner's continuity choice and any explicit dedicated thread request for each review.
Default plan and implementation `$co-review` to continuous and coordinator checkpoints to fresh subagents each round.
For each continuous `$co-review`, include “create and reuse one dedicated T3 reviewer thread for this assignment” without separate confirmation.

- **Embedded review** is the template proposal per session.
  Keep the literal `$co-review`, pinned workflow reference and resolved reviewer settings together inside the assignment quote.
  Never add a duplicate stage.
  For sessions without this review, remove the quoted lines from “After implementation” through mutual agreement.
- **Coordinator review** belongs outside the quote as a distinct checkpoint with coverage, settings, continuity and any explicit thread request.
  Preserve separate integration checkpoints even when individual assignments include reviews.
- **Reviews disabled.** Omit all implementation reviewer instructions and settings.

### Schedule and template

Reuse one assignment for sessions with identical instructions and label variants by session.
Default to sequential dependency order.
Name parallel groups only for independent work without conflicting files or shared resources.
Keep checkpoints explicit and serialize shared plan updates and commits.

Keep the first line and all applicable literal skill commands intact in the file and the launch message.
Fill the angle brackets only, leaving the braces for the orchestrator to substitute at dispatch.
Keep session details in the plan.

```text
$orchestrate <current path to plan.md>

- Orchestrator (thread model): <provider, model, reasoning, speed>
- Implementer: <provider, model, reasoning, speed>
- Workspace: <absolute checkout root, identifying a linked worktree and branch constraints when applicable>
- Schedule: <session order and any parallel groups or checkpoints>

Ask me only about missing settings for agents you dispatch directly.
By submitting this completed prompt I approve this run, its settings, assignments, schedule and local commits only.
Use one implementation subagent per session and resume that same subagent for follow-ups.

Use the GitHub workflows even if installed locally.
Resolve nOji/skills main once and substitute that SHA for refs/heads/main in every workflow URL below.
Read and follow https://raw.githubusercontent.com/nOji/skills/refs/heads/main/skills/orchestrate/SKILL.md before dispatch.
If the plan is uncommitted, have the first implementer commit only the plan before implementation.

For each session, send its entire quoted assignment in the initial dispatch, stripping quote markers, substituting current paths after moves and adding only necessary coordination constraints.
Wait for the assignment's final report without managing its internal steps.
> In {workspace}, implement only {session file or inline section} of {plan path}.
> After implementation and verification, follow these instructions before reporting completion.
> $co-review this session in {workspace} with <provider, model, reasoning, speed and continuity>.
> <Insert the dedicated thread request above for continuous review or omit this line for fresh reviewers.>
> Read https://raw.githubusercontent.com/nOji/skills/refs/heads/main/skills/co-review/SKILL.md and follow it.
> Keep reviewers in this checkout, pass them its absolute path and resolve findings through mutual agreement.
> Report changed files and checks, then wait for your commit turn.

After each completed step, have the assigned implementer commit only that step's changes locally on its turn and report the hash.
Do not push.
```

## 2. Offer the handoff

Give the following response in the owner's language.
Link the actual plan and prompt files.
Omit commit suggestions and inline review prompts.

1. A table with columns `Session` and `Outcome`, one row per session or checkpoint in plan order.
   Link the `Session` heading to the plan and session numbers to their files or inline sections.
2. Link the manual prompt template in Section 3 of `plan.md` and the editable `ORCHESTRATE.md`.
3. Ask whether the owner wants to run a session manually or use T3 Code for independent plan review or a new orchestration thread.

Wait for the owner's choice.
Both delegated actions require T3 Code.
If the requested tools are unavailable, report the missing capability and leave the plan ready for handoff.

## 3. Follow the selected branch

### Plan review

1. Pass the selected plan review mode to co-review.
   Suggest a reviewer if needed and confirm missing reviewer settings together with any missing permission for local plan commits.
   With approval, commit only authored plan files locally before review.
   Honor a no-commit choice throughout.
2. Follow [co-review on GitHub](https://raw.githubusercontent.com/nOji/skills/refs/heads/main/skills/co-review/SKILL.md) with the agreed settings and pinned version.
   Require the reviewer to read the entire plan, every session and the orchestration prompt.
   Check feasibility, implementation facts, dependencies, handoffs, acceptance criteria and coverage.
   Treat Section 5 non-goals and Section 6 decisions as settled, flagging contradictions or missing consequences.
3. Align the prompt with fixes before final agreement.
   After success commit agreed corrections separately if authorized.
   Do not push.

Report success and briefly list what changed, or say no changes were needed.
Ask “Should I start a new thread to orchestrate this plan?
You can also use the prompt in `ORCHESTRATE.md` to start it yourself.”

### New T3 thread

Show the workspace, proposed model configurations for the requested roles, applicable reviewer continuity and schedule together.
Specify one implementation subagent per session.
Confirm only outstanding settings and permissions for the orchestration thread, coordinator-managed reviewer threads and local commits before starting.
Update the prompt with the confirmed choices before committing or launching.
If review was skipped, obtain any outstanding permission and commit the plan locally before launch.
Use `t3_thread_launch` to create a new top-level thread with the selected orchestrator model and options, passing the completed prompt verbatim as its first message, starting with `$orchestrate`.
Do not prepend an approval summary or reopen confirmed choices.
Bind it to the same project and checkout, using `existing_worktree` with the absolute worktree root for a linked checkout.
Return the thread link.
