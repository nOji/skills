# Child runtime

Delegation requires T3 Code.
Find and call `orchestrator_capabilities` before selecting agents, including deferred or namespaced tools.
Reuse the result and offer only available provider instances, models, options and runtime modes for the requested role.
Use T3 tools for all launches, continuations and nested reviews.
If discovery fails or a required tool is unavailable, report the blocker before dispatch.

Request `runtimeMode: "full-access"` only when listed, authorized and within the parent's permissions.
Otherwise report the narrower mode before launch.
Give each launch or continuation a unique `clientRequestId` stable across retries.
Use T3's run records without exporting conversations or creating local run directories.
Wait for all pending work before reporting completion.

## Choose the session before launch

Check host instructions and tool availability before dispatch.

- **Fresh review** starts a new subagent every round, including rechecks.
  Do not ask the user to select a mode.
- **Continuous `co-review`** uses one [dedicated top-level thread](#dedicated-top-level-threads) from the first round through all rechecks.
- **Other continuous reviews** use a dedicated reviewer thread if explicitly requested.
  Otherwise start a review subagent and resume it for rechecks.
  If the host forbids child follow-ups or cannot preserve context, resolve authorization for a dedicated thread before the first round.
- **Implementors** always run as subagents.
  Keep the same subagent for the task through corrections, tracking and finalization.
  Never create or request a top-level implementation thread, even as a fallback.
  If required follow-ups cannot resume the same child, report the limitation before dispatch.
- **UI workers** in `delegate-ui` use one dedicated top-level thread per assignment through finalization.

Creating a top-level thread requires an explicit user request, which a continuous `co-review` invocation supplies for its one reviewer thread.
Reuse authorization from the prompt, applicable global instructions or approved plan.
Ask for missing thread permission only when the selected route requires it, alongside other choices or run approval.
A generic delegation request alone does not authorize a new thread.
If the requested mode cannot run, explain the specific restriction and obtain a supported choice before dispatch.
Never silently change continuity or replace an author.

## Subagents

For each new subagent, call `delegate_task` with the selected provider instance, model and options in `target`, `mode: "async"`, `interactionMode: "default"` and a self-contained brief.
Use `role: "implementation"` for implementors and `role: "review"` for reviewers.
Record its `childThreadId` and `taskId`.
For follow-ups to an implementor or a resumable reviewer subagent, call `t3_thread_send` on that same finished `childThreadId` with the follow-up, `mode: "queue"` and no `freshContext`.
Record the new `taskId` and `runId` for that round.
Follow the returned `next` instruction and await completion without polling.
For a follow-up without `next`, use the wait and timeout rules in step 4 below with the original `childThreadId` as `threadId` and the new `runId`.
After a completion wake-up or a completed blocking wait, read `task_status` for that round's `taskId`.
Treat `working`, `waiting_for_children`, pending child runs and turns yielded for a wake-up as interim.
Keep waiting on the same assignment through the host's completion notifications without polling or sending a follow-up.
Handle actual questions and approvals separately.
Accept success only with `workState: "result_available"`, no pending child runs and a final `summary` for the assignment.
Treat a failed task, provider error or missing summary at final completion as process failure.
Cancel with `task_cancel` by the active round's `taskId`.

## Dedicated top-level threads

The parent owns launch, follow-ups, waiting and cancellation for the entire exchange.
If you are a subagent launching a separate top-level thread, first verify you can stay active through its completion or the host can deliver your eventual final report to your parent across wake-ups.
If neither is supported, return that limitation as an assignment blocker before launching the thread.
An interim turn ending while you wait must never stand in for your final report.
Use thread and run IDs for these operations, keeping them separate from delegate task IDs.
Use `t3_thread_organize` where supported, always passing the explicit `threadId` of the top-level worker you created.
If snoozing or settling is unavailable or fails, continue the workflow without relaunching or interrupting the worker.

1. Get the parent's `currentThreadId` from `t3_thread_list` and its title from `t3_thread_read` metadata.
   When supported, include `delegatedFrom: { environmentId, threadId, title }` at launch using the parent's `environmentId` from `t3_environment_read` and verified thread metadata.
   Never guess missing lineage.
2. Call `t3_thread_launch` with the brief in `message`, selected `modelSelection: { instanceId, model, options }`, authorized mode and `interactionMode: "default"`.
   Set `title` to `[UI DELEGATE] <parent title>` for the `delegate-ui` worker or `[REVIEW] <parent title>` for reviewers.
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
