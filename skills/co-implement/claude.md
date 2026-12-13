# Claude Code parent guidance

Apply only when Claude Code loads the skill in harness CLI mode.
Use the approved unsandboxed Bash path.
If the parent sandbox restricts an authorized full-access run and Bash exposes `dangerouslyDisableSandbox`, use it.
Child flags cannot remove the parent sandbox.
Respect enforced denials without trying alternate command forms.

Use Bash's `run_in_background: true` and retain the task ID.
Wait for invocation and post-exit extraction in one attached shell block without `&` or `nohup`.
Never exit a headless parent while required work remains active.
Reuse the managed facility and authorized access on resume without repeated questions.
Report unavailable managed asynchronous execution.
