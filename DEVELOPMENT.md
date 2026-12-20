# Developing Agentic Coding Skills

## Repository design

Canonical maintainer sources and public installation files are deliberately separate.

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
The two parent-agent guides contain only CLI-runtime behavior that changes because Codex or Claude Code loaded the skill.
Commands for invoking supported products as child harnesses remain in `src/harness-cli.md`.
Before a release, an AI agent inventories every canonical skill definition, then compares Git history and uncommitted changes to determine which outputs are missing or stale.
For skills that delegate directly, it combines the definition with the required shared modules and copies the CLI and parent guides beside it.
It copies `ask-out` and `plan-ahead` with their own resources unchanged.
There is intentionally no committed build script or injection marker, so formatting may vary between release-preparation runs while the complete source meaning must remain intact.
Every definition under `src/skill-definitions/` is publishable, and its canonical name determines its generated directory and public entrypoint.
The source inventory determines the complete public skill set, so new definitions are included without updating a fixed release allowlist.
Shared modules are included according to each definition's workflow.
`delegate-ui` embeds the runtime and delegation rules and retains its own functional review rules.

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
3. Initialize and push this working draft when you are ready.

```bash
git init -b main
git add .
git commit -m "Initial public release"
git remote add origin git@github.com:nOji/skills.git
git push -u origin main
```

4. Verify remote discovery.

```bash
npx skills@latest add nOji/skills --list
```

The discovered skill names should exactly match the canonical definitions in the published revision, with no missing or extra entrypoints.

5. Smoke-test an actual copy install in a disposable directory.

```bash
skill_test_dir="$(mktemp -d)"
cd "$skill_test_dir"
git init
npx skills@latest add nOji/skills@co-review --agent codex --copy --yes
```

6. Add a short GitHub description and topics such as `agent-skills`, `codex`, and `claude-code`.
7. Keep the included MIT license, and retain any third-party notices if substantive upstream material is added later.

Tags, GitHub Releases, a changelog, and branch protection are useful later, but none is required for the first usable public release.

Skills can appear on [skills.sh](https://skills.sh/) after the public repository receives an install.
Separate registration is not required.
