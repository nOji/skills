# Developing Agentic Coding Skills for T3 Code

## Repository design

Each Markdown file in `src/skill-definitions/` defines a publishable skill.
Its name determines the installation directory under `skills/`.
The source inventory determines the full public skill set.

| Source | Purpose |
| --- | --- |
| `src/child-runtime.md` | T3 provider discovery, subagents and continuous threads |
| `src/delegation.md` | Selection, access, prompts, ownership and recovery |
| `src/review-protocol.md` | Review evidence, continuity and completion |
| `src/skill-resources/<name>/` | Resources copied into the corresponding package |
| `src/explicit-only.openai.yaml` | Invocation policy copied to each package’s `agents/openai.yaml` |

The release agent embeds the T3 runtime and delegation rules in each skill that launches agents directly.
It adds the shared review protocol where required.
`delegate-ui` retains its own functional review rules.
Delegating skills rely on T3 tools and their managed run records.

`ask-out` and `plan-ahead` ship as exact copies with their own resources.
The questionnaire runs locally with optional T3 notices.
Plan authoring stands alone, while delegated review and orchestration use the published T3 workflows.

There is no deterministic build script or injection marker.
Formatting may vary between releases, but generated skills must preserve the complete canonical meaning.

## Maintainer workflow

1. Edit the relevant shared sources, definitions in `src/skill-definitions/` or companion files in `src/skill-resources/`.
2. Invoke the repository owner's project-local `prepare-skill-release` skill.
3. Let that agent inventory every source definition, inspect both Git history and uncommitted changes, and skip regeneration for outputs that are already semantically aligned.
4. When generation is needed, let the agent combine the canonical inputs semantically and create missing or refresh stale generated skill directories.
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

6. Add a short GitHub description and topics such as `agent-skills`, `t3-code` and `multi-agent`.
7. Keep the included MIT license, and retain any third-party notices if substantive upstream material is added later.

Tags, GitHub Releases, a changelog, and branch protection are useful later, but none is required for the first usable public release.

Skills can appear on [skills.sh](https://skills.sh/) after the public repository receives an install.
Separate registration is not required.
