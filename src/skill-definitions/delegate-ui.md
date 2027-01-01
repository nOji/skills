---
name: delegate-ui
description: Delegate UI design and presentation in T3 Code when the user requests UI-only delegation or invokes delegate-ui. Keep feature logic and functional verification with the parent.
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
metadata:
  author: Nojan Arman
  github: https://github.com/nOji
  version: "1.1.1"
---

# Implement the feature and delegate its UI

You own delivery, feature logic, data and functional verification, including logic in shared UI files.
One UI worker, [kept as the same child](#keep-the-same-child) throughout, owns presentation and visual decisions within the user's requirements.

## 1. Select the worker

Discover workers through the [child runtime](#child-runtime) and [delegation rules](#delegation-rules).
Start preparation while waiting for missing selections if useful.
Launch only after selection and the prerequisites below are complete.

## 2. Verify the feature contract

1. Capture the initial ownership baseline.
2. Implement applicable backend and frontend logic yourself.
   Cover data structures, API access, persistence, transformations, state transitions, validation, permissions and action handlers.
3. Expose typed or clearly documented values and callbacks for each required state, including loading, empty, error, success and disabled.
4. Mark each integration point with a concise, syntactically valid comment giving a stable searchable ID, purpose, data, states, callbacks and required behavior.
   Where impractical, identify the existing component or symbol and precise region in the handoff.
5. Verify the foundation before handoff, leaving visual choices open.

## 3. Hand off all points together

Capture a handoff baseline separating your changes from the worker's.
Send one prompt covering every integration point under the worktree and minimal context rules.
Adapt this template with actual contracts and task details:

> Implement presentation for [feature purpose and observable behavior].
> For each point below, use the supplied values and callbacks.
> - Location and allowed edits, including relevant styles and assets: [path, placeholder or symbol, region, current lines as navigation aids].
> - Contract: [interface definitions, value shapes, state meanings and callbacks].
> - Requirements: [states, interactions, accessibility, explicit design requirements and supplied references].
>
> Choose layout, typography, styling and visual treatment within those requirements and applicable UI conventions.
> Bind controls and implement presentation behavior such as focus, hover and animation.
> Preserve data shapes, business data access, state transitions, validation, permissions and action semantics even in shared files.
> Return missing prerequisites to me with the affected point, required value or callback and intended interaction.
> Never invent substitute data or implement missing feature logic.
> Remove completed placeholders and report unfinished UI work or unmet prerequisites.

Retain the worker's `childThreadId`.
Wait for the handoff round to finish before inspecting changes or editing handed-off regions.

## 4. Review functionality and iterate

Read the final response and compare the work with the handoff baseline.
Check contracts, interactions, state rendering, callback bindings and accessibility.
Run appropriate integration checks and exercise the UI when possible.
Inspect visual output for required content, visibility, usability, functionality and explicit requirements.

| Finding | Owner and action |
| --- | --- |
| Missing prerequisite | Supply it yourself and update the contract |
| Mock, dead control or changed data shape used as a substitute | Reject the substitute and identify the missing behavior |
| Unauthorized logic change | Reconcile against the ownership baseline and preserve unrelated work |
| Outstanding UI work | Return it to the worker, leaving aesthetics and visual remedies to them |

Batch updated prerequisites and functional findings in one follow-up to the same child with unchanged settings.
For each point give evidence and expected behavior tied to functionality, a protected contract or an explicit requirement.
Invite reasoned challenges to non-issues and scope creep.
Repeat until all required states work with no placeholders or missing prerequisites.
On failure apply delegation recovery while preserving the session and design ownership.

## 5. Deliver

Verify the final integration after the last edit.
Report parent-owned functionality, delegated UI work, selected implementor, final response reference, completed checks and limitations.
Leave unfinished work explicitly open.
Follow the user's commit-message convention for the complete change and commit only when authorized.
