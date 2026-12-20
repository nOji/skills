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
For each review, preserve the owner's continuity choice or suggest continuous review and offer fresh rounds.
Record one editable choice in the prompt.

Default to sequential execution in dependency order.
Name parallel groups only when the plan shows independent work with no conflicting files or shared resources.
Keep checkpoints explicit and serialize shared plan updates and commits.

Keep the first line and both literal skill commands intact in the file and the launch message.
Fill the angle brackets only, leaving the braces for the orchestrator to substitute at dispatch.
Keep session details in the plan.

```text
$orchestrate <current path to plan.md>

- Orchestrator (thread model): <provider, model, reasoning, speed>
- Implementer: <provider, model, reasoning, speed>
- Implementation reviewer: <provider, model, reasoning, speed>
- Reviewer sessions: <continuous or fresh each round>
- Workspace: <absolute checkout root, identifying a linked worktree and branch constraints when applicable>
- Schedule: <session order and any parallel groups or checkpoints>

Resolve any missing settings with me before dispatch.
By submitting this completed prompt I approve this run, its settings and schedule, review of every implementation and local commits only.
Launch one top-level implementation thread per session.
For continuous review, launch and reuse one dedicated top-level reviewer thread per session.
For fresh review, use a new subagent each round.
Ask before changing modes.

Use the GitHub workflows even if installed locally.
Resolve nOji/skills main once and replace refs/heads/main in both URLs with that SHA.
Read and follow https://raw.githubusercontent.com/nOji/skills/refs/heads/main/skills/orchestrate/SKILL.md before dispatch.
If the plan is uncommitted, have the first implementer commit only the plan before implementation.

Use this assignment verbatim, substituting current paths after moves and adding only necessary concurrency constraints.
Strip the quote markers when sending either prompt.
> In {workspace}, implement only {session file or inline section} of {plan path}.
> Keep all reviewers in this checkout and pass them its absolute path.
> Report changed files and checks, then wait for review and your commit turn.

For implementer-managed review only, resume that implementer with this prompt.
> $co-review this session in {workspace} with {reviewer, reasoning, speed and continuity}.
> Read https://raw.githubusercontent.com/nOji/skills/refs/heads/main/skills/co-review/SKILL.md and follow it.
> For continuous review, launch and reuse one dedicated reviewer thread as authorized.
> Resolve findings and report agreement, then wait for your commit turn.

For relayed review, coordinate the reviewer yourself in the same checkout and pass its absolute path.
After agreement, have the same implementer commit only the session's changes locally on its turn and report the hash.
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

Suggest the plan reviewer and confirm any missing settings, continuity and required thread permission together.
Include any missing permission for local plan commits in that confirmation.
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

Show the workspace, three proposed model configurations, reviewer continuity and schedule together.
Specify one new T3 implementation thread per session and, only for continuous review, one dedicated reviewer thread per session.
Confirm the settings and permission to launch, including any required worker threads and local commits, before starting.
Update the prompt with the confirmed choices before committing or launching.
If review was skipped, commit the plan locally before launch.
Use `t3_thread_launch` to create a new top-level thread with the selected orchestrator model and options, passing the completed prompt verbatim as its first message, starting with `$orchestrate`.
Do not prepend an approval summary or reopen confirmed choices.
Bind it to the same project and checkout, using `existing_worktree` with the absolute worktree root for a linked checkout.
Return the thread link.
