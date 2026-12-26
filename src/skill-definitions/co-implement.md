---
name: co-implement
description: Supervise one T3 Code implementor when the user requests supervised implementation or invokes co-implement. Verify each revision through sign-off.
compatibility: Requires T3 Code orchestration tools and a configured provider for each delegated role.
metadata:
  author: Nojan Arman
  github: https://github.com/nOji
  version: "1.0.0"
---

# Supervise one implementation

You review the work yourself.
The same implementation subagent owns the task from dispatch through corrections.

## 1. Dispatch before studying the implementation

1. Use the [child runtime](#child-runtime) and [delegation rules](#delegation-rules) to select one implementor.
   Read only enough of any plan to locate the requested step.
2. Capture the initial ownership baseline.
   Send the original scope and named task documents intact, without substituting a plan of your own.
   Request changed files and unfinished work if needed for supervision.
3. Briefly announce the provider, model and task.
   Wait for the round to finish before studying implementation files, inspecting changes or reviewing.

## 2. Verify each round

Read the final response.
Compare every task-owned change against both the initial baseline and the previous round.
Apply the [review protocol](#review-protocol) yourself, including its evidence and ownership rules.
Verify completion claims against the actual changes and their dependencies.

## 3. Decide whether to sign off

Apply [supervisor sign-off](#supervisor-sign-off).
Record any obvious corrections you make.
For substantive or contestable issues, return evidence to the same implementor and invite disagreement.
Keep the settings, record a distinct round and repeat step 2 for new edits and affected conclusions.

Close only after verification leaves no blockers.
Include the implementor, changes and your own verification in the protocol's close-out report.
Mention staging only if performed.
Follow the user's commit-message convention for the complete change and commit only when authorized.
