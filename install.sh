#!/usr/bin/env bash
set -euo pipefail

options=(--agent codex --agent claude-code --global --yes)

npx --yes skills@latest add nOji/skills --skill '*' "${options[@]}"
npx --yes skills@latest add mattpocock/skills --skill grilling "${options[@]}"
