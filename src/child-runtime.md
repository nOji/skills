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

| Operation | Tool use |
| --- | --- |
| New or fresh session | `delegate_task` with selected provider instance, model and options in `target`, `mode: "async"`, appropriate `role` and a self-contained minimal brief |
| Continue where permitted | `t3_thread_send` to the recorded `childThreadId` with the follow-up |
| Wait | Follow the returned `next` instruction and await completion notifications without polling |
| Result | Once settled, read the round's `summary` from `task_status` by `taskId` |
| Cancel | `task_cancel` by `taskId` |

Request `runtimeMode: "full-access"` when authorized and listed, otherwise report the narrower mode before launch.
Give each launch or continuation a unique `clientRequestId` stable across retries.
Record each session's `childThreadId` and each round's own `taskId` for conversation and result references.
Use only tool-managed run records.
Never create local run directories or export conversations, summaries, metadata or diagnostics.
Pending child runs delay completion.
A failed task, provider error in the summary or missing final summary constitutes process failure.

Check host restrictions before offering session continuity.
If the host requires a new `delegate_task` for every review or re-check, only fresh reviewer rounds are available.
If a requested mode or route is unavailable, explain the conflict and obtain a supported choice before launching the affected work.
Never silently change continuity, substitute a new author or bypass restrictions by switching runtimes.

## Harness CLIs

Read the adjacent `harness-cli.md` completely before running children.
Read only the adjacent parent guide matching the agent loading this skill, `codex.md` for Codex or `claude.md` for Claude Code.
Other parents use their native managed asynchronous process facility without either guide.
