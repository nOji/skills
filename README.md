<p align="center">
  <img src="./docs/images/header.webp" width="100%" alt="A developer working with two coding agents, one planning tasks and the other reviewing changes.">
</p>

<h1 align="center">Agentic Coding Skills for T3 Code</h1>

<p align="center">
  Plan features, split work across agents and get independent reviews using the providers you configure in T3 Code.
</p>

## Install

The shortcut installs all six skills plus Matt Pocock’s [grilling](https://github.com/mattpocock/skills/tree/main/skills/productivity/grilling) globally for Codex and Claude Code, without prompts.

```bash
installer="$(curl -fsSL https://raw.githubusercontent.com/nOji/skills/main/install.sh)" && bash -c "$installer"
```

To choose individual skills or other supported installation targets, use the [Vercel Skills CLI](https://github.com/vercel-labs/skills).

```bash
npx skills@latest add nOji/skills
```

## Pick a skill

| I want to… | Use | T3 Code required? |
| :--- | :--- | :--- |
| Get a decision from someone outside the chat | [`ask-out`](#ask-out) | No, notifications are optional |
| Break a big feature into sessions I can resume | [`plan-ahead`](#plan-ahead) | Only for delegated review or orchestration |
| Run a plan with several agents | [`orchestrate`](#orchestrate) | Yes |
| Keep a second agent involved across turns | [`co-implement`](#co-implement) | Yes |
| Give a second agent creative control over the UI | [`delegate-ui`](#delegate-ui) | Yes |
| Get an independent review and resolve the findings | [`co-review`](#co-review) | Yes |

Start in a provider that can load the skill and invoke it by name.
The examples use Codex syntax (`$co-review`).
In Claude Code, use a slash instead (`/co-review`).

## ask-out

**Get the answer from the person who owns the decision.**

![Share a questionnaire link, let a teammate decide and continue with their answer.](./docs/images/ask-out.webp)

When a product question blocks work, give your teammate a temporary questionnaire they can answer without reading your chat.
Your agent handles clarifications on the same link, brings the decision back to your conversation and continues the work you authorized.

```text
$ask-out Create a short questionnaire for our product lead about duplicate
contacts in CSV imports. Show what each option would do to an existing contact.
```

> **Should an import change a contact we already have?**
>
> Sam’s saved number ends in 0142.
> The CSV lists 0198 for the same email.
>
> ◯ Keep 0142 and list the skipped row in the report.<br>
> ◯ Replace 0142 with 0198.<br>
> ◯ Ask the person importing the file to choose.

Use a host that can run a local Node.js 18.17+ process after your turn ends.
You can ask your agent to check for replies manually or receive notifications in a verified local T3 thread.
Public links require `cloudflared`.
Anyone with the link can respond, so share it only with the intended decision-maker.

## plan-ahead

**Start the next session without retelling the whole project.**

![Turn an idea into a session plan so the next agent can resume where you left off.](./docs/images/plan-ahead.webp)

Turn a feature idea into a plan with dependencies, decisions and checks for each session.
Run each session yourself with the supplied prompt or hand off the full plan in T3 Code with an editable `ORCHESTRATE.md`.

```text
$plan-ahead Plan CSV contact imports. Split the work so a fresh agent can
pick up each session. Leave a decision point for the duplicate policy.
```

If your project has a local `init-plan` or `oneaff-plan` skill, it takes precedence.
Otherwise, the planner loads grilling, co-review and orchestrate from GitHub as needed.
A short plan can keep every session in one file.

```text
plans/todo/contact-import/
├── discussion.md     Decisions and open questions
├── plan.md           Session goals, order and checks
└── ORCHESTRATE.md    Editable prompt to run the plan
```

## orchestrate

**Approve the schedule once, then let agents work through it.**

![Approve the plan, run independent tasks in parallel and check the combined result.](./docs/images/orchestrate.webp)

Give the coordinator a plan or an ordered task list.
It proposes which tasks can run together, where to pause and when to commit locally.
Each task runs in one implementation subagent that also handles follow-ups.
Ask the coordinator to run a review checkpoint and it will send findings back to the implementer until both agents agree.
If you put `$co-review` inside the implementation prompt, the implementer handles that review and the coordinator waits for the finished assignment.
You can still request a separate integration review across tasks.

```text
$orchestrate Run plans/todo/contact-import/plan.md. Once the row format
is settled, run independent tasks in parallel. Review the integration
before committing it locally. Do not push.
```

## co-implement

**Keep one collaborator with you from the first question through the final review.**

![Two agents investigate in parallel and compare findings, then one builds and both review the result.](./docs/images/co-implement.webp)

Start with `$co-implement` so hosts that require explicit invocation load the skill.
Your agent sends the task to a collaborator before starting its own investigation.
They compare findings and debate decisions that would change the outcome.
Your agent makes the edits, then both independently review the result until they agree.
For an exact edit, they skip the investigation and go straight to the change and review.

```text
$co-implement Find out why our CSV import splits quoted names.
Fix it and add a regression test.
```

Ask a follow-up like “What about multiline addresses?” and the same pair investigates.
Your agent briefly explains what the collaboration changed or confirmed.
Say “stop co-implementing” to continue solo.
Invoke the skill again in this conversation to resume the same T3 thread, or ask for a fresh one.

## delegate-ui

**Give a designer room to explore while your agent owns the behavior.**

![Your agent builds the logic, a second agent designs the interface and your agent tests the working app.](./docs/images/delegate-ui.webp)

Describe the experience you want.
A second agent designs and builds the presentation while your agent connects real data, wires up actions and checks that the finished interface works.

```text
$delegate-ui Build an import preview that helps people fix bad rows.
Make errors easy to scan on a phone and let keyboard users jump to
the next error. Use our existing validation API.
```

| Your agent owns | The UI agent owns |
| :--- | :--- |
| Fetching validation results | Layout and visual hierarchy |
| Tracking the selected error | How the selected row stands out |
| Connecting and checking keyboard actions | Focus styles and responsive controls |

## co-review

**Get a second opinion on a plan, a diff or a finished task.**

![An independent reviewer flags a problem, the author verifies it and both agree on the fix.](./docs/images/co-review.webp)

Your agent and an independent reviewer check the same work in parallel using the same criteria.
Your agent compares both sets of findings, checks each claim against the evidence and fixes confirmed issues.
If the agents disagree, they exchange evidence until they agree or need a decision from you.

```text
$co-review Review the current diff for data loss. Check what happens
if someone retries a partially completed import.
```

Here’s how a retry bug might come up in review.

> **Reviewer** · A retry could create a second copy of the first 50 contacts.<br>
> **Author** · I reproduced it by interrupting the second batch.
> I fixed the retry and added a test.<br>
> **Reviewer** · The test now covers the interrupted batch.
> The contact count stays at 50 after replay.

<details>
<summary>Choosing a reviewer for follow-up rounds</summary>

By default, `$co-review` asks your agent to open one dedicated T3 reviewer thread and reuse it through all fixes without asking for separate permission.
Add “use a fresh reviewer each round” to start a new subagent with the original brief, prior findings and responses each time.
In both modes, your agent shares its thread link and tells the reviewer which exchanges to read for context.

</details>

## Setup and updates

Use Git for repository work and Node.js 22.20+ with npm for the Vercel Skills CLI.
The shortcut also needs Bash and curl.

For delegation, start in T3 Code with its orchestration tools enabled.
Choose from the providers and models T3 makes available for each role.
You can mix providers across roles or use the same one throughout.
Your agent asks for any missing choices, including effort and speed when supported.

<details>
<summary>More install options and updates</summary>

The [installer](./install.sh) installs globally under `~/.agents/skills/` and symlinks skills into `~/.claude/skills/`.
From a local checkout, run `bash install.sh`.
The Vercel CLI defaults to the current project unless you pass `--global`.

```bash
# List available skills
npx skills@latest add nOji/skills --list

# Install one skill
npx skills@latest add nOji/skills@co-review

# Install all repository skills globally for Codex
npx skills@latest add nOji/skills --skill '*' --agent codex --global --yes

# Try a standalone questionnaire in a single session
npx skills@latest use nOji/skills@ask-out --agent codex

# Update installed skills
npx skills@latest update
```

</details>

[MIT license](./LICENSE) · [Development and releases](./DEVELOPMENT.md)
