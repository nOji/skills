# Repository instructions

Before adding a skill, editing skill sources (including shared instructions), or generating publishable skills in `skills/`, read and follow the [repository-local writing-for-agents skill](./.agents/skills/writing-for-agents/SKILL.md) directly from this path.

The canonical skill definitions live in `src/skill-definitions/`.
T3 Code is the only delegation runtime.
The canonical T3 lifecycle and delegation rules live in `src/child-runtime.md` and `src/delegation.md`.
The canonical shared review protocol lives in `src/review-protocol.md`.
The `skills/` directory is AI-generated, committed distribution output.
There is intentionally no deterministic build script or injection marker.

Do not edit `skills/` during ordinary source work.
When the user explicitly asks to prepare a release, use the project-local `prepare-skill-release` skill when available, decide from Git history and uncommitted state whether regeneration is needed, and combine the canonical inputs according to that skill only when needed.
Different release-preparation runs may produce different formatting, but they must preserve the complete canonical meaning.
Every definition under `src/skill-definitions/` is a publishable skill.
Derive the normal Vercel Skills CLI discovery surface from the complete canonical source inventory, including new definitions.
Never use a fixed skill list or count.
Internal maintainer skills remain outside that canonical directory and the public discovery surface.

Do not commit or push unless the user explicitly asks.
