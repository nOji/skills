---
name: delegate-ui
description: Delegate visual design and presentation to a T3 Code agent while owning feature logic, data and functional verification. Use when the user requests UI-only delegation or invokes delegate-ui.
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
---

# Implement the feature and delegate its UI

You own delivery, feature logic, data and functional review.
Keep one UI worker in a continuous session for presentation and visual design within the user's requirements.

## 1. Select the UI worker

Use the [child runtime](#child-runtime) to discover workers under the [delegation rules](#delegation-rules).
You may prepare the feature while awaiting missing selections.
Complete selection and prerequisites before launching.

## 2. Prepare the functional foundation

Capture the initial ownership baseline before implementation.
Implement backend and frontend logic yourself, including data structures, API access, persistence, transformations, state transitions, validation, permissions and action handlers as applicable.
This responsibility extends into shared UI files.
Expose typed or clearly documented values and callbacks for all required states, including loading, empty, error, success and disabled conditions.
Verify the foundation before handoff.

Mark integration points with concise, syntactically valid comments containing stable searchable identifiers, purpose, data, states, callbacks and required behavior.
Where comments are impractical, identify the existing component or symbol and precise region in the handoff.
Leave visual decisions open.

## 3. Batch the UI handoff

Capture a handoff baseline distinguishing your work from the child's.
Send one consolidated prompt for all integration points, using the delegation rules for worktrees and minimal context.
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

Retain the UI session ID.
Wait for the handoff round to finish before inspecting changes or editing handed-off regions.

## 4. Review functionality and iterate

Read the final response and compare changes with the handoff baseline.
Check contracts, interactions, state rendering, callback bindings and accessibility.
Run appropriate integration checks and exercise the UI when possible.
Inspect visual output for required content, visibility, usability, functionality and explicit requirements.
Leave aesthetics and visual remedies to the child.

Supply missing prerequisites yourself and update the contract.
Reject mocks, dead controls and altered data shapes as substitutes.
Reconcile unauthorized logic changes against the ownership baseline, preserving unrelated work.
Return only outstanding UI work to the child.

Batch prerequisites and functional findings into one follow-up to the same session with unchanged settings.
Identify each affected point, expected behavior and evidence.
Tie every requested correction to intended functionality, a protected contract or an explicit user requirement.
Invite reasoned pushback against non-issues and scope creep.
Repeat until the integrated feature works across required states with no placeholders or missing prerequisites.
Apply delegation recovery rules on failure, preserving the session and design ownership.

## 5. Deliver

Verify the final integration after the last edit.
Report parent-owned functionality, delegated UI work, selected implementor, final response reference, completed checks and limitations.
Leave unfinished work explicitly open.
Follow the user's commit-message convention for the complete change and commit only when authorized.
