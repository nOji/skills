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
Recommend continuous review where supported and let the owner choose continuous or fresh rounds.
Keep the plan reviewer out of the orchestration prompt.
The orchestrator setting tells the owner which model to start the thread with.

Default to sequential execution in dependency order.
Name parallel groups only when the plan shows independent work with no conflicting files or shared resources.
Keep checkpoints explicit and serialize shared plan updates and commits.

```text
- Orchestrator (thread model): <provider, model, reasoning, speed>
- Implementer: <provider, model, reasoning, speed>
- Implementation reviewer: <provider, model, reasoning, speed>
- Reviewer sessions: <continuous or fresh each round>
- Workspace: <absolute checkout root, identifying a linked worktree when applicable>

Orchestrate <current path to plan.md> in the workspace above.
Schedule: <session order and any parallel groups or checkpoints>

By submitting this prompt I approve this run, its settings and schedule, review of every implementation and local commits only.
In T3, create the necessary implementation and review threads for continuous sessions.
Resolve the main branch of nOji/skills once at launch and use that commit for both links and their companion guides.
Read and follow https://raw.githubusercontent.com/nOji/skills/refs/heads/main/skills/orchestrate/SKILL.md directly from GitHub, even where it calls for installed skills.

Coordinate the work and delegate each session to its own implementer.
If the plan is uncommitted, have the first implementer commit only the plan before any session starts.
Give each implementer the current plan path and their assigned session file or inline section, updating paths after folder moves.
Pass the workspace path to every implementer and reviewer, including reviewers launched by implementers, and keep everyone in that checkout.
Use the review route selected by the orchestration workflow.
Append the following to each assignment, including the co-review paragraph with the actual reviewer settings and pinned URL only for implementer-managed reviews.

> Implement only this session.
>
> Once done, co-review your implementation with the specified reviewer and continuity.
> Read and follow https://raw.githubusercontent.com/nOji/skills/refs/heads/main/skills/co-review/SKILL.md directly from GitHub and resolve companion guides relative to that URL.
>
> When the review succeeds and it is your commit turn, commit your session's changes locally and report completion with the commit hash.
> Do not push.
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
Confirm the settings and permission to launch, including any required worker threads and local commits, before starting.
Pass the confirmed settings and approval in the launch message without reopening those choices in the new thread.
If review was skipped, commit the plan locally before launch.
Launch a new top-level thread with the selected orchestrator model and options, passing the completed prompt as its first message.
Bind it to the same project and checkout, using `existing_worktree` with the absolute worktree root for a linked checkout.
Return the thread link.
