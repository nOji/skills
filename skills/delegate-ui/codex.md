# Codex parent guidance

Apply only when Codex loads the skill in harness CLI mode.
Use the approved host command path for discovery, launch, resume and lifecycle operations.
For sandboxed parent commands set `sandbox_permissions: "require_escalated"` with a task-specific justification citing the authorized run.
Use an unrestricted host path directly when already available.
A parent sandbox failure does not establish child unavailability.
Carry authorization across harnesses, rounds and nested reviews without asking again.
Report and respect host approval denials.

Each round, launch with a short initial yield and retain a distinct process-session handle per concurrent task.
Keep invocation and post-exit extraction in one attached shell block.
Use Codex's managed input/wait operation until exit without backgrounding or reading streamed transcripts.
Report unavailable managed asynchronous execution.

When building multiline shell in JavaScript, preserve literal quoting, backslashes, skill mentions and quoted heredocs unchanged.
