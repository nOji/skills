# Hand off the plan

## Prepare the prompt

Write `ORCHESTRATE.md` in the plan folder, including for inline plans.
Make the whole file one copyable prompt.
Fill in the template with the absolute checkout root, project-relative plan path, schedule and editable model settings.
Preserve the owner's choices when refreshing it.
Writing or reading the prompt grants no permission to run it.

Use the available provider catalog and your judgment to suggest current Codex and Claude models.
Use explicit provider and model names and supported settings.
These are suggestions until the owner confirms them or submits the prompt.

| Role                    | Model                                           | Reasoning | Speed                               |
| ----------------------- | ----------------------------------------------- | --------- | ----------------------------------- |
| Plan reviewer           | Frontier model from the other family            | High      | Normal                              |
| Orchestrator            | Lightweight model from the plan author's family | Low       | Fast if supported, otherwise normal |
| Implementer             | Frontier model from the plan author's family    | Medium    | Normal                              |
| Implementation reviewer | Frontier model from the other family            | Medium    | Normal                              |

Only the orchestrator may use fast mode.
If the author belongs to neither family, choose one for implementation and the other for review.
For each review, honor the owner's explicit choice for this run, then their applicable standing instructions, including system prompts.
If neither specifies continuity, offer continuous or fresh rounds and recommend continuous when available.
Record a single choice in the prompt, editable until submission or confirmation.
Never qualify a selection with "where supported" or add an automatic fallback.
If the selected mode is unavailable, explain why and ask before changing it.
Keep the plan reviewer out of the orchestration prompt.
The orchestrator setting tells the owner which model to start the thread with.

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

By submitting this prompt I approve this run, its settings and schedule, review of every implementation and local commits only.
In T3, launch one top-level implementation thread per session.
For continuous review, reuse the same reviewer for all rounds of that session, launching a dedicated top-level thread in T3.
For fresh review, use a new reviewer each round.
Ask before changing modes.

Use the GitHub workflows even if installed locally.
Resolve nOji/skills main once, replace refs/heads/main in both URLs with that SHA and resolve companion guides relative to each pinned URL.
Read and follow https://raw.githubusercontent.com/nOji/skills/refs/heads/main/skills/orchestrate/SKILL.md before dispatch.
If the plan is uncommitted, have the first implementer commit only the plan before implementation.

Use this assignment verbatim, substituting current paths after moves and adding only necessary concurrency constraints.
Strip the quote markers when sending either prompt.
> In {workspace}, implement only {session file or inline section} of {plan path}.
> Keep all reviewers in this checkout and pass them its absolute path.
> Report changed files and checks, then wait for review and your commit turn.

For implementer-managed review only, resume that implementer with this prompt.
> $co-review this session in {workspace} with {reviewer, reasoning, speed and continuity}.
> Follow https://raw.githubusercontent.com/nOji/skills/refs/heads/main/skills/co-review/SKILL.md and its relative guides from GitHub.
> For continuous review in T3, launch and reuse one dedicated reviewer thread as authorized.
> Resolve findings and report agreement, then wait for your commit turn.

For relayed review, coordinate the reviewer yourself in the same checkout and pass its absolute path.
After agreement, have the same implementer commit only the session's changes locally on its turn and report the hash.
Do not push.
```

## Respond after authoring

Check the host context and look for `t3_thread_launch`, including deferred and namespaced tools.
Offer a new thread only in T3 Code with thread launch available.
Give the following response in order, in the owner's language.
Link the actual plan and prompt files.
Omit commit suggestions and inline review prompts.

1. A table with columns `Session` and `Outcome`, one row per session or checkpoint in plan order, with a short description of what each achieves.
   Link the `Session` heading to the plan and session numbers to their files or inline sections.
2. **Would you like me to co-review this using another agent?**
3. Use exactly one closing line.
   - In T3 with thread launch available, “Or should I skip the co-review and start a new thread to orchestrate this plan?
     You can also use the prompt in `ORCHESTRATE.md` to start it yourself.”
   - Otherwise, “You can also skip the review and use the prompt in `ORCHESTRATE.md` to initiate orchestration for this plan.”

Wait for the owner's choice.

## If the owner chooses plan review

Suggest the plan reviewer and confirm any missing settings, continuity and required thread permission together.
Commit only the authored plan files locally before review.
Read and follow [co-review on GitHub](https://raw.githubusercontent.com/nOji/skills/refs/heads/main/skills/co-review/SKILL.md) with the agreed settings.
Have the reviewer read the full plan, all sessions and the orchestration prompt.
Check feasibility, implementation facts, dependencies, handoffs, acceptance criteria and coverage.
Treat Section 5 non-goals and Section 6 decisions as settled, flagging contradictions or missing consequences.
Keep the prompt aligned with any fixes before final agreement.
After a successful review, commit agreed corrections separately if any.
Do not push.

Report success and briefly list what changed, or say no changes were needed.
When thread launch is available in T3, ask “Should I start a new thread to orchestrate this plan?
You can also use the prompt in `ORCHESTRATE.md` to start it yourself.”
Otherwise say “You can use the prompt in `ORCHESTRATE.md` to initiate orchestration for this plan.”

## If the owner chooses a new T3 thread

Show the workspace, three proposed model configurations, reviewer continuity and schedule together.
Specify one new T3 implementation thread per session and, only for continuous review, one dedicated reviewer thread per session.
Confirm the settings and permission to launch, including any required worker threads and local commits, before starting.
Update the prompt with the confirmed choices before committing or launching.
If review was skipped, commit the plan locally before launch.
Launch a new top-level thread with the selected orchestrator model and options, passing the completed prompt verbatim as its first message, starting with `$orchestrate`.
Do not prepend an approval summary or reopen confirmed choices.
Bind it to the same project and checkout, using `existing_worktree` with the absolute worktree root for a linked checkout.
Return the thread link.
