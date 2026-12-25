# Hand off the plan

## Prepare the prompt

Write `ORCHESTRATE.md` in the plan folder, including for inline plans.
Make the whole file one copyable prompt.
Fill in the template with the absolute checkout root, project-relative plan path, schedule and editable model settings.
Preserve the owner's choices when refreshing it.
Writing or reading the prompt grants no permission to run it.

Use the owner's explicit choices first, then applicable standing instructions.
Authoring requires no provider lookup.
Suggest editable settings from known T3 Code providers, leaving unknown values as clearly marked placeholders.
Prefer a capable implementer, an independent reviewer and a lightweight coordinator.
Suggest high effort for plan review, medium for implementation and its review, and low for coordination when offered.
Suggest normal speed except for an optional fast coordinator.
Include only supported options and never invent models or silently substitute settings.
Before delegation, verify choices against `orchestrator_capabilities` and resolve missing or unavailable selections with the owner.
Fill and confirm missing settings for the requested roles before launch.

Keep the plan reviewer separate from the orchestration prompt.
The orchestrator setting tells the owner which model to start the thread with.
For each review, preserve the owner's continuity choice and any explicit request for a dedicated reviewer thread.
Otherwise use continuous review for plan and implementation `$co-review` assignments and a fresh subagent each round for coordinator-managed checkpoints.
For each continuous `$co-review`, include “create and reuse one dedicated T3 reviewer thread for this assignment” in the review instructions without separate confirmation.

Use one reusable assignment for sessions with the same instructions and label any variants with the sessions they cover.
The editable template proposes a per-session review inside that assignment.
Keep its literal `$co-review` command, pinned workflow reference and resolved reviewer settings together inside the quote.
Never add a second review stage for that assignment.
For sessions without an embedded review, omit the quoted review instructions from “After implementation” through mutual agreement.
For a review the owner assigns to the coordinator, put its coverage, reviewer settings, continuity and any explicit thread request outside the quote as a separate checkpoint.
Keep distinct integration checkpoints even when individual assignments also include reviews.
Omit all implementation reviewer instructions and settings when reviews are disabled.

Default to sequential execution in dependency order.
Name parallel groups only when the plan shows independent work with no conflicting files or shared resources.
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

## Respond after authoring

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

## If the owner chooses plan review

Apply the plan review mode above and pass it to co-review.
Suggest a plan reviewer if none was selected and confirm missing reviewer settings together with any missing permission for local plan commits.
With approval, commit only the authored plan files locally before review.
Honor a no-commit choice throughout review.
Read and follow [co-review on GitHub](https://raw.githubusercontent.com/nOji/skills/refs/heads/main/skills/co-review/SKILL.md) with the agreed settings.
Have the reviewer read the full plan, all sessions and the orchestration prompt.
Check feasibility, implementation facts, dependencies, handoffs, acceptance criteria and coverage.
Treat Section 5 non-goals and Section 6 decisions as settled, flagging contradictions or missing consequences.
Keep the prompt aligned with any fixes before final agreement.
After a successful review, commit agreed corrections separately if authorized.
Do not push.

Report success and briefly list what changed, or say no changes were needed.
Ask “Should I start a new thread to orchestrate this plan?
You can also use the prompt in `ORCHESTRATE.md` to start it yourself.”

## If the owner chooses a new T3 thread

Show the workspace, proposed model configurations for the requested roles, applicable reviewer continuity and schedule together.
Specify one implementation subagent per session.
Confirm only outstanding settings and permissions for the orchestration thread, coordinator-managed reviewer threads and local commits before starting.
Update the prompt with the confirmed choices before committing or launching.
If review was skipped, commit the plan locally before launch.
Use `t3_thread_launch` to create a new top-level thread with the selected orchestrator model and options, passing the completed prompt verbatim as its first message, starting with `$orchestrate`.
Do not prepend an approval summary or reopen confirmed choices.
Bind it to the same project and checkout, using `existing_worktree` with the absolute worktree root for a linked checkout.
Return the thread link.
