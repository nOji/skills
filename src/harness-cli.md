# Harness CLI reference

Use only in harness CLI mode alongside the embedded delegation rules and applicable parent guide.
Checked against documentation and CLI help on 2026-09-06 for Codex 0.153.4 and Claude Code 2.1.246, without exhaustive execution coverage.
For other versions consult installed help and current catalogs.
Never invent flags or model IDs.

## 1. Discover and select

Before studying implementation files, find the installed executables.
A parent may delegate to the same product.

```bash
command -v codex
command -v claude
```

Check each executable independently for models and authentication without exposing credentials or full configuration.

For Codex, filter the catalog before it enters the parent context:

```bash
set -o pipefail
codex debug models | jq -r '
  .models[] | select(.visibility == "list")
  | [.slug,
     ([.supported_reasoning_levels[]?.effort] | join(", ")),
     ([.service_tiers[]?.id] | join(", "))]
  | @tsv
'
```

Never print the raw Codex catalog because it contains model prompts.

For Claude check `claude auth status`, supported aliases, [model configuration](https://code.claude.com/docs/en/model-config) and known account restrictions.
Claude documents no general `--list-models` equivalent.
A prose response to `/model` cannot establish account availability.

| Harness | Model and effort | Speed |
| --- | --- | --- |
| Codex | `-m <id>`, `-c 'model_reasoning_effort="<effort>"'` | Normal uses the configured standard setting, fast uses `-c 'service_tier="priority"'` when supported |
| Claude Code | `--model <alias-or-id>`, `--effort <supported-level>` | Supported Opus models can use `--settings '{"fastMode":true}'` |

Omit effort flags for models that do not support them.
If an explicit normal-speed choice conflicts with saved fast-mode settings, resolve that per-run setting before launch rather than silently retaining fast mode.
Claude fast mode requires supported account access and may use separately billed usage credits.
Explain that distinction when offering it.
See [Claude fast mode](https://code.claude.com/docs/en/fast-mode).

## 2. Full-access CLI settings

Use both the parent's approved host facility and the authorized child flags.
Each sandbox applies independently.
Never default to Codex's `workspace-write` for full-access tasks.
See [Codex non-interactive execution](https://learn.chatgpt.com/docs/non-interactive-mode) and [permissions](https://learn.chatgpt.com/docs/permissions).

| Child | Full-access launch settings |
| --- | --- |
| Codex | `--dangerously-bypass-approvals-and-sandbox`, on both launch and resume |
| Claude Code | `--permission-mode bypassPermissions --settings '{"sandbox":{"enabled":false}}'` |

Claude's permission mode and Bash sandbox are separate controls.
These options do not override explicit administrative restrictions or create missing credentials.
See [Claude permissions](https://code.claude.com/docs/en/permissions) and [Claude sandboxing](https://code.claude.com/docs/en/sandboxing).

Set `agent_workspace` to the actual task directory, using the assigned worktree's absolute path for every round.
Merge per-run settings without discarding unrelated settings or disabling normal capabilities.
Do not simplify delegation with `env -i`, artificial home/config directories, `--ignore-user-config`, `--ignore-rules`, `--bare`, `--safe-mode`, `--strict-mcp-config` or tool allowlists.
Never disable skills, session persistence or other normal capabilities.

See [Claude headless context loading](https://code.claude.com/docs/en/headless) and [Codex instruction discovery](https://learn.chatgpt.com/docs/agent-configuration/agents-md).

## 3. Skill invocation in CLI prompts

Use a quoted heredoc or correctly quoted argument so the shell does not expand `$co-review` or interpret Markdown.
Claude documents slash-skill expansion in `-p` prompts.

## 4. Run files

Before creating run artifacts or launching a child in a Git working tree, establish a local ignore rule:

```bash
agent_exclude_path="$(git rev-parse --git-path info/exclude)" || exit 1
mkdir -p "$(dirname "$agent_exclude_path")"
touch "$agent_exclude_path"
grep -qxF '/.agent-runs/' "$agent_exclude_path" ||
  printf '\n/.agent-runs/\n' >> "$agent_exclude_path"
git check-ignore -q --no-index .agent-runs/.ignore-check || exit 1
test -z "$(git ls-files -- .agent-runs)" || {
  echo "Run artifacts are already tracked; resolve that before delegation." >&2
  exit 1
}
mkdir -p .agent-runs
```

Use only locally ignored `.agent-runs/` for artifacts.
Leave tracked `.gitignore` unchanged and never store runs in `/tmp`.
Stop before launch outside a Git working tree or if artifacts cannot remain untracked.
Store ownership baselines here, plus orchestration tracking when no location exists.
Save `git diff --cached --binary HEAD` and `git diff --binary` separately alongside the untracked manifest and restorable content.
Compare an unborn index against the empty tree.

Use unique stems per task, role and nested review, e.g. `.agent-runs/<task>-<role>`.
Create new `-r1.log` and `-r1.response.md` files per round, incrementing the round number.
Keep each exact session ID in a stable one-line `.session` file.
Fresh rounds use new files such as `-r2.session` without overwriting earlier IDs.

Only mechanical post-exit extraction to files may consume streamed logs for final output, session metadata or bounded diagnostics.
Never inspect or print transcripts.
Read the final response after exit and the session file for continuation.

## 5. Launch, continue, or start fresh

Use a managed asynchronous handle for waiting until exit, lifecycle checks and cancellation.
Report inability to manage process lifetime.
Keep invocation, post-exit extraction and exit-status propagation together in one attached Bash-compatible block without `&`, `nohup` or detaching.

Set `agent_model`, supported `agent_effort`, `agent_workspace`, `agent_log`, `agent_response` and `agent_session` for the round.
Run in `agent_workspace`.
For continuation require a nonempty saved session file and read its exact ID into `agent_session_id`.
For fresh sessions launch with a new session file and self-contained brief without resume or session flags.
For Claude, define `agent_finish_json_round` from the finalizer section inside that same managed shell block before invoking the CLI.

### Codex

```bash
agent_exit=0
codex exec \
  --dangerously-bypass-approvals-and-sandbox \
  -m "$agent_model" \
  -c "model_reasoning_effort=\"$agent_effort\"" \
  --json -o "$agent_response" \
  - > "$agent_log" 2>&1 <<'AGENT_PROMPT' || agent_exit=$?
<user task, preceded by an explicit skill mention when requested>
AGENT_PROMPT

if ! test -s "$agent_session"; then
  jq -Rr 'fromjson? | objects | select(.type == "thread.started") | .thread_id // empty' \
    "$agent_log" 2>/dev/null | head -n 1 > "$agent_session"
fi
exit "$agent_exit"
```

Add `-c 'service_tier="priority"'` only for a selected, supported fast tier.
Codex writes the final response through `-o`.
The structured `thread.started.thread_id` identifies this exact child.
See [Codex exec output](https://learn.chatgpt.com/docs/non-interactive-mode).

To continue the session, read the saved ID and replace the invocation with:

```bash
agent_session_id="$(sed -n '1p' "$agent_session")"
test -n "$agent_session_id" || exit 1
agent_exit=0
codex exec resume \
  --dangerously-bypass-approvals-and-sandbox \
  -m "$agent_model" \
  -c "model_reasoning_effort=\"$agent_effort\"" \
  --json -o "$agent_response" \
  "$agent_session_id" - > "$agent_log" 2>&1 <<'AGENT_PROMPT' || agent_exit=$?
<follow-up for this same task>
AGENT_PROMPT
exit "$agent_exit"
```

Repeat the selected speed setting too.
All flags precede the session ID.
Do not add `--sandbox` to `exec resume`.
The full-access flag above is supported on both forms.

### Claude Code

```bash
agent_exit=0
claude -p \
  --model "$agent_model" --effort "$agent_effort" \
  --permission-mode bypassPermissions \
  --settings '{"sandbox":{"enabled":false}}' \
  --output-format stream-json --verbose \
  > "$agent_log" 2>&1 <<'AGENT_PROMPT' || agent_exit=$?
<user task, or /co-review followed by the task and supplied choices>
AGENT_PROMPT
agent_finish_json_round
exit "$agent_exit"
```

Omit `--effort` for unsupported models.
If speed was explicitly chosen, merge `"fastMode":true` or `"fastMode":false` into that same settings object as appropriate.
For resume, add `--resume "$agent_session_id"` after `-p`, retaining all other settings and using new round files.
Never disable session persistence.
The working directory controls normal project discovery.
`--add-dir` only adds other directories when needed.
See [Claude CLI flags](https://code.claude.com/docs/en/cli-reference).

### JSON finalizer for Claude

Call this local helper only after Claude exits to extract its terminal report and session metadata.

```bash
agent_finish_json_round() {
jq -Rsr --argjson code "$agent_exit" '
  [split("\n")[] | fromjson? | objects] as $events
  | ([$events[] | select(.type == "result")] | last) as $r
  | ([$events[] | select(.type == "system" and .subtype == "init")] | first) as $init
  | "RUN_STATUS: \(if $code == 0 and $r != null and $r.is_error != true
                       and $r.subtype == "success"
                       and (($r.result // "") | length) > 0
                    then "COMPLETED" else "FAILED" end)\n"
    + "SESSION_ID: \($r.session_id // $init.session_id // "")\n"
    + "MODEL: \($init.model // "")\n"
    + "SUBTYPE: \($r.subtype // "")\n"
    + "API_ERROR_STATUS: \($r.api_error_status // "")\n\n"
    + ($r.result // "No terminal report; use bounded failure extraction.")
' "$agent_log" > "$agent_response" 2>/dev/null

if ! test -s "$agent_session"; then
  sed -n 's/^SESSION_ID: //p' "$agent_response" | head -n 1 > "$agent_session"
fi
}
```

A `FAILED` header overrides a zero exit status.
Read Claude's terminal result for task outcome.
Resume only the exact saved ID.
Never overwrite it with another ID or use `--last`, `--continue`, file order or the parent's session.
Report missing IDs under the delegation rules.

## 6. CLI failure diagnostics

A non-zero exit, missing final response, materialized error, or missing required terminal result is a process failure.

For failures without a useful final diagnostic, mechanically extract only explicit error records into a new response file:

```bash
jq -Rsr '
  [split("\n")[] | fromjson? | objects
   | select(.type == "error" or .type == "turn.failed"
            or (.type == "result" and .is_error == true))
   | (.message // (if (.error | type) == "object" then .error.message else .error end)
      // .result // .errors // empty)
   | if type == "string" then . else tojson end]
  | "RUN_FAILED\n" + (.[-3:] | join("\n") | .[0:2000])
' "$agent_log" > "$agent_response" 2>/dev/null
```

Choose a separate round-specific failure path to preserve useful reports.
For startup failures without structured events, allow bounded file-to-file extraction of plain CLI errors.
Report exit status if no diagnostic exists.

Follow the delegation rules for recovery and reporting.
