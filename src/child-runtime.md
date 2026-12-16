# Child runtime

Before child discovery or launch, look up `orchestrator_capabilities`, including deferred tools and MCP prefixes such as `mcp__t3-code__` or `mcp__t3_code__`.
Load its schema and attempt one direct call before concluding it is absent.
Use orchestrator tools on success, otherwise harness CLIs.
Keep that runtime for all launches, continuations and nested reviews you run.

## Orchestrator tools

Reuse the successful discovery response.
Offer only listed provider instances, models, options and runtime modes.
Use the corresponding tools from the same server under the host's routing and lifecycle rules.
Skip `harness-cli.md`, `codex.md` and `claude.md`.

Request `runtimeMode: "full-access"` when authorized, listed and within the parent's permissions.
Otherwise report the narrower mode before launch.
Give each launch or continuation a unique `clientRequestId` stable across retries.
Use only tool-managed run records.
Never create local run directories or export conversations, summaries, metadata or diagnostics.
Pending child runs delay completion.
Outside T3, use the host's supported session controls for the selected continuity.

### Choose the T3 session before launch

- **Fresh** uses a new subagent for each round, including every delegated review or re-check.
- **Continuous** uses one dedicated top-level thread per task and role from the first round onward.
  This includes implementors who must return for fixes or finalization, UI workers and reviewers selected for continuous review.

Check host restrictions and tool availability before offering either route.
A requirement to start a new `delegate_task` for every delegated review or re-check rules out resuming a review subagent.
Offer continuous review only if the host permits user-requested top-level review threads and the parent can wait for each round.

T3 requires an explicit user request to create a top-level thread.
Only ask about reviewer continuity for a requested child reviewer whose session choice is missing.
When both routes are available, ask "Should I create one T3 review thread for all rounds or use a fresh subagent each round?"
If continuity is already settled, ask only for missing thread authorization alongside other choices or in the run approval.
Reuse explicit thread requests from the prompt, applicable global instructions or approved plan.
A generic delegation request alone does not authorize a new thread.

If a requested route is unavailable, explain the conflict and obtain a supported choice before launching the affected work.
Never silently change continuity, substitute a new author or bypass restrictions by switching runtimes.

### Fresh subagents

For each T3 delegate, call `delegate_task` with the selected provider instance, model and options in `target`, `mode: "async"`, the appropriate `role` and a self-contained minimal brief.
Record its `childThreadId` and `taskId`.
Follow the returned `next` instruction and await completion without polling.
Once settled, read the final `summary` from `task_status` by `taskId`.
Treat a failed task, provider error in the summary or missing final summary as process failure.
Cancel with `task_cancel` by `taskId`.
Never send a review follow-up to a delegate's `childThreadId`.

### Continuous T3 threads

The parent owns launch, follow-ups, waiting and cancellation for the entire exchange.
Use thread and run IDs for these operations, keeping them separate from delegate task IDs.
Use `t3_thread_organize` where supported, always passing the explicit `threadId` of the top-level worker you created.
If snoozing or settling is unavailable or fails, continue the workflow without relaunching or interrupting the worker.

1. Get the parent's `currentThreadId` from `t3_thread_list` and its title from `t3_thread_read` metadata.
   When supported, include `delegatedFrom: { environmentId, threadId, title }` at launch using the parent's `environmentId` from `t3_environment_read` and verified thread metadata.
   Never guess missing lineage.
2. Call `t3_thread_launch` with the brief in `message`, selected `modelSelection: { instanceId, model, options }`, authorized mode and `interactionMode: "default"`.
   Set `title` to `[UI DELEGATE] <parent title>` for the `delegate-ui` worker, `[REVIEW] <parent title>` for reviewers and `[IMPLEMENT] <parent title>` for other implementors.
   Append a short task label to distinguish parallel assignments, or use it in place of a missing parent title.
   Set `generateTitle: false` to preserve the prefix.
   When the task is in a linked worktree, including the parent's own, set `workspaceStrategy: { type: "existing_worktree", worktreePath: "<absolute worktree root>" }`.
   Use the default `root` strategy only for the project checkout.
   If T3 cannot bind the required worktree, stop before launch and report the mismatch.
3. Request `notifyOnCompletion: true` at launch when available.
   This wake-up is best effort and covers only the first run.
   Save the returned `threadId`, verbatim `link` and first `runId`.
   Immediately after launch, use `action: "snooze"` with `snoozedUntil` set to an ISO 8601 UTC timestamp 24 hours ahead unless the user specifies another duration.
   If a run ID is missing, recover it only from this request's metadata before waiting.
4. After each launch or follow-up, use `t3_thread_wait` with that exact `threadId` and `runId`.
   Set `untilDelegatedWorkSettled: true` to include the run's delegated and background tasks.
   Never assume this also waits for separate top-level threads launched by that run.
   On timeout with `next`, follow it and end the turn for the wake-up.
   On timeout without `next`, repeat the blocking wait.
   Never poll or treat a timeout, question or approval request as completion.
   If a worker you snoozed needs attention or fails, use `action: "unsnooze"` if still snoozed.
5. Consume the final response once for the recorded `runId` or the wait's explicit `resultRun` for delegated or background work.
   If needed, use `t3_thread_read` to retrieve that result by matching the run ID.
   Ignore duplicate or stale wake-ups.
   Use the thread's verbatim `link` when reporting it.
6. For the next round send only the follow-up to the same idle top-level `threadId` using `t3_thread_send` with `mode: "queue"` and no `freshContext`.
   If your follow-up wakes a snoozed worker, snooze it again unless the user intervened or the thread needs attention.
   Record the returned `runId` and repeat the wait and result steps.
   On cancellation, interrupt only the owned active run with `t3_thread_interrupt` by `threadId` and `runId`.
7. Once the worker's final response is recorded and its role is complete, call `t3_thread_organize` with `action: "settle"` and its `threadId`.
   Keep the thread open across rounds and while that worker has pending work, approvals, decisions, fixes or finalization.

## Harness CLIs

Read the adjacent `harness-cli.md` completely before running children.
Read only the adjacent parent guide matching the agent loading this skill, `codex.md` for Codex or `claude.md` for Claude Code.
Other parents use their native managed asynchronous process facility without either guide.
