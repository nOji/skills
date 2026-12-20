<p align="center">
  <img src="./docs/images/header.webp" width="100%" alt="A developer working with two coding agents, one planning tasks and the other reviewing changes.">
</p>

<h1 align="center">Agentic Coding Skills</h1>

<p align="center">
  Plan features, split work across agents and get an independent code review with Codex and Claude Code.
</p>

## Install

Install all six skills plus Matt Pocock’s [grilling](https://github.com/mattpocock/skills/tree/main/skills/productivity/grilling) globally for Codex and Claude Code, without prompts.

```bash
installer="$(curl -fsSL https://raw.githubusercontent.com/nOji/skills/main/install.sh)" && bash -c "$installer"
```

Or choose skills and agents interactively with the [Vercel Skills CLI](https://github.com/vercel-labs/skills).

```bash
npx skills@latest add nOji/skills
```

## Pick a skill

| I want to… | Use |
| :--- | :--- |
| Get a decision from someone outside the chat | [`ask-out`](#ask-out) |
| Break a big feature into sessions I can resume | [`plan-ahead`](#plan-ahead) |
| Run a plan with several agents | [`orchestrate`](#orchestrate) |
| Have one agent build and another check the work | [`co-implement`](#co-implement) |
| Give a second agent creative control over the UI | [`delegate-ui`](#delegate-ui) |
| Get an independent review and resolve the findings | [`co-review`](#co-review) |

Invoke each skill by name.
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

Public links require `cloudflared`.
Anyone with the link can respond, so share it only with the intended decision-maker.

## plan-ahead

**Start the next session without retelling the whole project.**

![Turn an idea into a session plan so the next agent can resume where you left off.](./docs/images/plan-ahead.webp)

Turn a feature idea into a plan with dependencies, decisions and checks for each session.
You get a prompt to start the next session yourself and an editable `ORCHESTRATE.md` to hand off the full plan.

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
You choose which steps need review before the next batch starts.

```text
$orchestrate Run plans/todo/contact-import/plan.md. Once the row format
is settled, run independent tasks in parallel. Review the integration
before committing it locally. Do not push.
```

## co-implement

**Give one agent the task and keep your current agent as supervisor.**

![One agent builds, the supervisor spots a bug and the pair revises and verifies the work.](./docs/images/co-implement.webp)

Use this for a bounded change with a clear definition of done.
The same implementer handles revisions, so you can specify the outcome once.
Your agent checks the work independently and sends back concrete problems until it can sign off.

```text
$co-implement Build the CSV parser. Support quoted commas and report
malformed rows with their line numbers. Include regression tests for both.
```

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

Your agent asks an independent reviewer to look for problems, checks each claim against the evidence and fixes confirmed issues.
If the agents disagree, they exchange evidence until they agree or need a decision from you.

```text
$co-review Review the current diff for data loss. Check what happens
if someone retries a partially completed import. Keep the same reviewer
through the fixes.
```

Here’s how a retry bug might come up in review.

> **Reviewer** · A retry could create a second copy of the first 50 contacts.<br>
> **Author** · I reproduced it by interrupting the second batch.
> I fixed the retry and added a test.<br>
> **Reviewer** · The test now covers the interrupted batch.
> The contact count stays at 50 after replay.

<details>
<summary>Choosing a reviewer for follow-up rounds</summary>

Keep the same reviewer to follow an issue through revisions, or ask for a fresh reviewer each round.
If you have no standing preference and the plan leaves it open, your agent will ask.

In T3 Code, fresh reviews use a new subagent each round.
You can put this preference in your global agent instructions for continuous sessions where supported.

> Use continuous sessions for independent reviews unless I ask for fresh reviewers.
> In T3 Code, create a new top-level thread for each continuous reviewer or implementor, including UI workers, and reuse it across rounds.

</details>

## Setup and updates

Use macOS, Linux or WSL with Git, a POSIX shell, standard Unix utilities, `jq`, Node.js 22.20+ and npm.
For delegation, sign in to a current Codex or Claude Code CLI unless your host provides built-in orchestration tools.
You can use the same product for both agents.
Your agent checks availability and asks for missing choices such as model, effort and speed.
Allow background processes and approve host-shell access when Codex requests it.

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

# Try one skill for a single session
npx skills@latest use nOji/skills@co-review --agent codex

# Update installed skills
npx skills@latest update
```

</details>

[MIT license](./LICENSE) · [Development and releases](./DEVELOPMENT.md)
