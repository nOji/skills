# Child runtime

Use T3 Code for every dispatch, continuation and nested review.

1. **Discover.** Find and call `orchestrator_capabilities` before selecting agents, checking deferred and namespaced tools too.
   Reuse the result and offer only listed provider instances, models, options and runtime modes available for the role.
   If discovery fails or required tools are missing, stop before dispatch and report the blocker.
2. **Check access.** Request `runtimeMode: "full-access"` only when listed, authorized and within the parent's permissions.
   Announce any narrower mode before launch.
3. **Record.** Give each launch or continuation a unique `clientRequestId` and reuse that ID for retries of that request.
   Keep T3 run records without exporting conversations or creating local run directories.
   Wait for all pending work before reporting completion.

## Choose the session before launch

Check host instructions and tool support for the entire assignment, including follow-ups.

| Assignment | Session | Rechecks and finalization |
| --- | --- | --- |
| Delegated implementation | [Subagent](#subagents) only | Resume the same child for corrections, tracking and finalization |
| Fresh review | Review subagent | New subagent every round, without a mode question |
| `co-implement` investigation and review | One dedicated top-level thread | Reuse across tasks and reactivation in this conversation |
| Continuous `co-review` | One [dedicated top-level thread](#dedicated-top-level-threads) | Reuse from round one |
| Other continuous review | Resumable review subagent unless a dedicated thread is explicitly requested | Keep the same reviewer |
| `delegate-ui` | One dedicated top-level thread per assignment | Keep it through finalization |

If implementation follow-ups cannot resume the child, report the limitation before dispatch.
Never request or create a top-level implementation thread.
For other continuous reviews where child follow-ups are forbidden or lose context, resolve dedicated thread authorization before round one.

A top-level thread needs an explicit user request.
Explicit `co-implement` supplies it for one collaborator and continuous `co-review` for one reviewer.
Generic delegation alone cannot authorize a new thread.
Reuse authorization from the prompt, applicable global instructions or approved plan.
Ask only for permission missing on the chosen route, alongside other choices or run approval.
If the route cannot run, explain the restriction and obtain a supported choice before dispatch.
Never silently switch continuity or replace the author.

## Subagents

Choose one action for this round, then wait for its result.

- **Launch.** Call `delegate_task` with a self-contained brief, selected provider instance, model and options in `target`, `mode: "async"` and `interactionMode: "default"`.
   Use `role: "implementation"` or `role: "review"` as appropriate.
   Record `childThreadId` and `taskId`.
- **Resume.** For implementors and resumable reviewers, send only the follow-up to the finished `childThreadId` via `t3_thread_send` with `mode: "queue"` and no `freshContext`.
   Record this round's new `taskId` and `runId`.

1. **Wait.** Follow the returned `next` without polling.
   For a follow-up without `next`, use step 4 of [dedicated top-level threads](#dedicated-top-level-threads) with the original `childThreadId` as `threadId` and the new `runId`.
2. **Verify completion.** After a completion wake-up or completed blocking wait, read `task_status` for this round's `taskId`.
   For `working`, `waiting_for_children`, pending child runs or turns yielded for wake-up, keep waiting for host notifications on the same assignment without polling or sending follow-ups.
   Handle actual questions and approvals separately.
   Success requires `workState: "result_available"`, no pending child runs and a final assignment `summary`.
   A failed task, provider error or missing summary at final completion is a process failure.

Cancel only with `task_cancel` using the active round's `taskId`.

## Dedicated top-level threads

The parent manages the entire exchange by thread and run ID, separate from delegate task IDs.
If you are a subagent launching a separate top-level thread, verify you can stay active until completion or deliver your eventual final report to your parent across wake-ups.
If neither works, return an assignment blocker before launch.
An interim yield cannot serve as your final report.

Use `t3_thread_organize` with the explicit `threadId` of the worker you created.
If snoozing or settling fails or is unavailable, continue without interrupting or relaunching the worker.

1. **Lineage.** Get the parent's `currentThreadId` from `t3_thread_list` and its title from `t3_thread_read` metadata.
   When supported, include `delegatedFrom: { environmentId, threadId, title }` at launch using the parent's `environmentId` from `t3_environment_read` and verified thread metadata.
   Never guess missing lineage.
2. **Launch.** Call `t3_thread_launch` with the brief in `message`, selected `modelSelection: { instanceId, model, options }`, authorized mode and `interactionMode: "default"`.
   Set `title` to `[UI DELEGATE] <parent title>` for the `delegate-ui` worker, `[CO-IMPLEMENT] <parent title>` for a new collaborator or `[REVIEW] <parent title>` for reviewers.
   Append a short task label to distinguish parallel assignments, or use it in place of a missing parent title.
   Set `generateTitle: false` to preserve the prefix.
   When the task is in a linked worktree, including the parent's own, set `workspaceStrategy: { type: "existing_worktree", worktreePath: "<absolute worktree root>" }`.
   Use the default `root` strategy only for the project checkout.
   If T3 cannot bind the required worktree, stop before launch and report the mismatch.
3. **Record and snooze.** Request `notifyOnCompletion: true` at launch when available.
   This wake-up is best effort and covers only the first run.
   Save the returned `threadId`, verbatim `link` and first `runId`.
   Immediately after launch, use `action: "snooze"` with `snoozedUntil` set to an ISO 8601 UTC timestamp 24 hours ahead unless the user specifies another duration.
   If a run ID is missing, recover it only from this request's metadata before waiting.
4. **Wait.** After each launch or follow-up, use `t3_thread_wait` with that exact `threadId` and `runId`.
   Set `untilDelegatedWorkSettled: true` to include the run's delegated and background tasks.
   Never assume this also waits for separate top-level threads launched by that run.
   On timeout with `next`, follow it and end the turn for the wake-up.
   On timeout without `next`, repeat the blocking wait.
   Never poll or treat a timeout, question or approval request as completion.
   If a worker you snoozed needs attention or fails, use `action: "unsnooze"` if still snoozed.
5. **Read once.** Consume the final response once for the recorded `runId` or the wait's explicit `resultRun` for delegated or background work.
   If needed, use `t3_thread_read` to retrieve that result by matching the run ID.
   Ignore duplicate or stale wake-ups.
   Use the thread's verbatim `link` when reporting it.
6. **Continue or cancel.** For the next round send only the follow-up to the same idle top-level `threadId` using `t3_thread_send` with `mode: "queue"` and no `freshContext`.
   If your follow-up wakes a snoozed worker, snooze it again unless the user intervened or the thread needs attention.
   Record the returned `runId` and repeat the wait and result steps.
   On cancellation, interrupt only the owned active run with `t3_thread_interrupt` by `threadId` and `runId`.
7. **Settle.** Once the worker's final response is recorded and its role is complete, call `t3_thread_organize` with `action: "settle"` and its `threadId`.
   Keep the thread open across rounds and while that worker has pending work, approvals, decisions, fixes or finalization.
