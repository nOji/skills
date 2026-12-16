# Agent Harness Skills

Install every skill in this repository plus Matt Pocock's [`grilling`](https://github.com/mattpocock/skills/tree/main/skills/productivity/grilling) globally for Codex and Claude Code without prompts.

```bash
installer="$(curl -fsSL https://raw.githubusercontent.com/nOji/skills/main/install.sh)" && bash -c "$installer"
```

From a local checkout, run `bash install.sh`.
The [installer](./install.sh) uses [Vercel's Skills CLI](https://github.com/vercel-labs/skills/blob/main/docs/commands.md) to install the published skills in `~/.agents/skills/` for Codex and symlink them into `~/.claude/skills/` for Claude Code.

## Included skills

This GitHub repository distributes [Agent Skills](https://agentskills.io/) for Codex and Claude Code.
New skills become installable when their generated packages are published under `skills/` on `main`.

| Skill | Purpose |
| --- | --- |
| [`ask-out`](./skills/ask-out/SKILL.md) | Collects answers from an outside decision-maker through a temporary questionnaire. |
| [`co-implement`](./skills/co-implement/SKILL.md) | Supervises one implementor across review and revision rounds. |
| [`co-review`](./skills/co-review/SKILL.md) | Requests an independent review, verifies each finding, and iterates until both agents agree or a user decision is required. |
| [`delegate-ui`](./skills/delegate-ui/SKILL.md) | Keeps feature logic with the parent, delegates presentation and visual design to a child agent, and checks functional integration. |
| [`plan-ahead`](./skills/plan-ahead/SKILL.md) | Authors a multi-session execution plan and an editable orchestration prompt. |
| [`orchestrate`](./skills/orchestrate/SKILL.md) | Runs an ordered queue of delegated tasks in user-approved batches without acting as the implementer or reviewer. |

Each skill is designed for explicit user invocation, and the bundled Codex policy disables implicit invocation.
Invoke it using the syntax supported by your agent, such as `$co-review` in Codex or `/co-review` in Claude Code.

## Installation

Inspect the available skills without installing them:

```bash
npx skills@latest add nOji/skills --list
```

Open the interactive skill and agent picker:

```bash
npx skills@latest add nOji/skills
```

Install one skill:

```bash
npx skills@latest add nOji/skills@co-review
```

Install all skills globally for Codex without prompts:

```bash
npx skills@latest add nOji/skills --skill '*' --agent codex --global --yes
```

Project installation is the default when `--global` is omitted.
Installed skills can be refreshed later with:

```bash
npx skills@latest update
```

You can also use one skill for a single session without permanently installing it:

```bash
npx skills@latest use nOji/skills@co-review --agent codex
```

## Runtime requirements

The Vercel installer supports many agents, but these particular workflows have a narrower runtime contract.

- Use macOS, Linux, or WSL with Git, a POSIX-compatible shell, `jq`, and standard Unix utilities available.
- Use Node.js 22.20 or newer with npm to run the current `skills@latest` CLI.
- Install and authenticate at least one supported child harness: Codex or Claude Code, unless the host exposes `orchestrator_capabilities` tools for launching children.
- The child harness may use the same product as the supervising agent.
- Use current child-harness CLI releases that accept the model-listing, permission, and resume options verified by the shared `harness-cli.md` reference.
- Allow the supervising agent to manage long-running child processes asynchronously and, when the parent is Codex, request its documented host-shell approval.

The skills perform live availability and model checks before delegating.
Delegation requires user selections for the child harness and model, plus effort and speed wherever supported.
`plan-ahead` suggests editable settings and loads grilling, co-review and orchestration from GitHub as needed.
It honors project-local `init-plan` and `oneaff-plan` overrides.
An installed skill cannot provide credentials, usage quota, or a missing coding-agent CLI.

## Review sessions

The parent asks whether to reuse one reviewer or start fresh each round unless the prompt, approved plan or global agent instructions already specify a choice.
In T3 Code, fresh reviews use a new subagent each round.
Continuous reviewers and implementors each use a dedicated top-level thread when requested and supported.
The parent waits for each round and sends follow-ups to the same continuous thread.

You can set a standing preference in your global agent instructions.

> Use continuous sessions for independent reviews unless I ask for fresh reviewers.
> In T3 Code, create a new top-level thread for each continuous reviewer or implementor, including UI workers, and reuse it across rounds.

## Repository design

Canonical maintainer sources and public installation files are deliberately separate:

```text
src/
  codex.md                       # Guidance only for a Codex parent agent
  claude.md                      # Guidance only for a Claude Code parent agent
  child-runtime.md               # Chooses orchestrator tools or harness CLIs
  delegation.md                  # Runtime-independent delegation and ownership rules
  harness-cli.md                 # Child CLI commands and local run records for delegating skills
  review-protocol.md             # Shared review dialogue, continuity, and completion rules
  explicit-only.openai.yaml
  skill-definitions/
    ask-out.md
    co-implement.md
    co-review.md
    delegate-ui.md
    plan-ahead.md
    orchestrate.md
  skill-resources/               # Companion files for individual skills

skills/                              # Generated layout at release
  ask-out/
    SKILL.md
    agents/openai.yaml
    ...                              # Questionnaire app and resources
  co-implement/
    SKILL.md                         # Definition plus embedded shared modules
    harness-cli.md
    codex.md
    claude.md
    agents/openai.yaml
  co-review/
    SKILL.md                         # Definition plus embedded shared modules
    harness-cli.md
    codex.md
    claude.md
    agents/openai.yaml
  delegate-ui/
    SKILL.md                         # Definition plus embedded runtime and delegation rules
    harness-cli.md
    codex.md
    claude.md
    agents/openai.yaml
  plan-ahead/
    SKILL.md
    references/final-response.md
    agents/openai.yaml
  orchestrate/
    SKILL.md                         # Definition plus embedded shared modules
    harness-cli.md
    codex.md
    claude.md
    agents/openai.yaml
```

`src/child-runtime.md` decides how children run.
When the loading agent can call an `orchestrator_capabilities` tool, it discovers, launches, continues, and cancels children through that tool family and ignores `harness-cli.md` and the parent guides.
Otherwise it reads the adjacent `harness-cli.md` and its matching parent guide.
`src/delegation.md` is the single source of truth for runtime-independent selection, access, prompt, ownership, session, and failure rules.
`src/harness-cli.md` is the single source of truth for child CLI command forms and local run-artifact storage.
Orchestrator-tool runs use tool-managed threads and task results directly, without creating local run directories or copying conversations and results into files.
`src/review-protocol.md` is the single source of truth for review evidence, dialogue, continuity, ownership, and completion.
The two parent-agent guides contain only CLI-runtime behavior that changes because Codex or Claude Code loaded the skill; commands for invoking supported products as child harnesses remain in `src/harness-cli.md`.
Before a release, an AI agent inventories every canonical skill definition, then compares Git history and uncommitted changes to determine which outputs are missing or stale.
For skills that delegate directly, it combines the definition with the required shared modules and copies the CLI and parent guides beside it.
It copies `ask-out` and `plan-ahead` with their own resources unchanged.
There is intentionally no committed build script or injection marker, so formatting may vary between release-preparation runs while the complete source meaning must remain intact.
Every definition under `src/skill-definitions/` is publishable, and its canonical name determines its generated directory and public entrypoint.
The source inventory determines the complete public skill set, so new definitions are included without updating a fixed release allowlist.
Shared modules are included according to each definition's workflow; delegate-ui embeds the runtime and delegation rules and retains its own functional review rules.

## Maintainer workflow

1. Edit the relevant shared sources, definitions in `src/skill-definitions/` or companion files in `src/skill-resources/`.
2. Invoke the repository owner's project-local `prepare-skill-release` skill.
3. Let that agent inventory every source definition, inspect both Git history and uncommitted changes, and skip regeneration for outputs that are already semantically aligned.
4. When generation is needed, let the agent combine the canonical inputs semantically, copy the parent-agent guides, and create missing or refresh stale generated skill directories.
5. Review the canonical and generated diff carefully because generation is intentionally agent-driven rather than byte-deterministic.
6. Confirm the skill names reported by `npx skills@latest add . --list` exactly match the complete canonical source inventory, with no missing or extra entrypoints.
7. Commit both the source changes and any regenerated `skills/` output.

During ordinary development, never edit `skills/` directly.
Publish the generated `co-review` and `orchestrate` workflows on `main` before rolling out project planners that depend on new workflow behavior.

## Publish this repository

No npm publication, marketplace submission, Changesets setup, or plugin manifest is required.
Once the repository is public on GitHub, users can install directly from its `nOji/skills` slug.

1. Verify that the README and installer use the correct GitHub owner and repository name.
2. In GitHub, create an empty public repository without generating another README, license, or `.gitignore`.
3. Initialize and push this working draft when you are ready:

```bash
git init -b main
git add .
git commit -m "Initial public release"
git remote add origin git@github.com:nOji/skills.git
git push -u origin main
```

4. Verify remote discovery:

```bash
npx skills@latest add nOji/skills --list
```

The discovered skill names should exactly match the canonical definitions in the published revision, with no missing or extra entrypoints.

5. Smoke-test an actual copy install in a disposable directory:

```bash
skill_test_dir="$(mktemp -d)"
cd "$skill_test_dir"
git init
npx skills@latest add nOji/skills@co-review --agent codex --copy --yes
```

6. Add a short GitHub description and topics such as `agent-skills`, `codex`, and `claude-code`.
7. Keep the included MIT license, and retain any third-party notices if substantive upstream material is added later.

Tags, GitHub Releases, a changelog, and branch protection are useful later, but none is required for the first usable public release.

Skills can appear on [skills.sh](https://skills.sh/) after the public repository receives an install; separate registration is not required.

## License

[MIT](./LICENSE)
