# Child runtime

Use T3 Code for every dispatch, continuation and nested review.

1. **Discover.** Find and call `orchestrator_capabilities` before selecting agents, checking deferred and namespaced tools too.
   Reuse the result and offer only listed provider instances, models and options available for the role.
   If discovery fails or required tools are missing, stop before dispatch and report the blocker.
2. **Inherit access.** Omit `runtimeMode` so each child runs with its parent's access.
   Set a narrower mode only when the user asks for one.
3. **Record.** Give each launch or continuation a unique `clientRequestId` and reuse that ID for retries of that request.
   Keep T3 run records without exporting conversations or creating local run directories.
   Wait for all pending work before reporting completion.

## Keep the same child

By invoking a workflow with a continuous role, the user asks you to keep working with that same child, including after its run finishes.
This is the case T3's instructions reserve for `t3_thread_send`.
Use a new delegate each review round unless the user explicitly selects continuous review.

| Role | Child |
| --- | --- |
| Implementor | One per assignment, kept through corrections, tracking and finalization |
| `co-implement` collaborator | One per conversation for investigation and any explicitly continuous reviews |
| Continuous reviewer | One per review, kept from round one through agreement |
| `delegate-ui` worker | One per assignment, kept through finalization |
| Fresh reviewer | A new child every round |

These workflows name T3's `delegate_task` for every child, including one on your own provider and model.
It is the T3 route that supports follow-ups after a child finishes, while some native subagents end after one reply.

When you are a subagent yourself, a workflow included in your assignment is the instruction to delegate that T3 requires.
Dispatch and continue its children the same way.

## Subagents

Choose one action for each round, then wait for its result.

- **Launch.** Call `delegate_task` with an [opening brief](#opening-brief), the selected provider instance, model and options in `target`, `mode: "async"` and `interactionMode: "default"`.
  Use `role: "implementation"`, `"review"` or `"research"` as appropriate.
  Record the `childThreadId`, which identifies the child for good, and this round's `taskId` and `childRunId`.
- **Resume.** Send only the follow-up to the same `childThreadId` via `t3_thread_send` with `mode: "queue"` and no `freshContext`.
  Record this round's new `taskId` and `runId`.
  New IDs mark a new round of the same conversation.

1. **Wait.** Follow the returned `next`.
   Without one, finish your own independent work, then end the turn and let the completion wake you.
   If you must keep the turn open, call `t3_thread_wait` with the `childThreadId`, this round's run ID and `untilDelegatedWorkSettled: true`.
   On timeout follow its `next`, or repeat the wait when there is none.
   Never poll or treat a timeout, question or approval request as completion.
2. **Verify completion.** After each completion wake-up or completed wait, read `task_status` for this round's `taskId`.
   For `working`, `waiting_for_children` or pending child runs, return to step 1 for the same round without sending a follow-up.
   The round is settled at `workState: "result_available"` with no pending child runs.
   A failed task, provider error or missing `summary` at that point is a process failure.
3. **Check the answer.** T3 also marks refusals and clarification requests as completed.
   For either, resume the same child with the user's decision that answers it, quoted and linked to its source.
   Ask the user only when no existing decision covers it.
   If the child still declines, report its stated reason as a blocker.
   Handle any other incomplete result as the workflow directs.

Cancel only with `task_cancel` using the active round's `taskId`, which also stops queued turns and the child's own delegates.
When more work is authorized after a cancellation, resume the same child and confirm it still has its context.

**Recover after compaction.** Find the `childThreadId` and its latest task and run IDs in this thread's activity through `t3_thread_read`, or list children with `t3_thread_list` and `includeSubagents: true`.
Match the child by its recorded IDs and parent, never by title alone.
