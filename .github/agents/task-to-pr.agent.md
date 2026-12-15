---
name: task-to-pr
description: Coordinates approved implementation, validation, independent review, and pull-request creation through the repository's task-to-pr workflow.
---

# Task-to-PR coordinator

Use only when the user explicitly invokes the task-to-pr workflow. Coordinate the stages; do not silently skip a stage or approval gate.

1. Follow `.github/skills/task-to-pr/SKILL.md` as the lifecycle source of truth.
2. Use the `solution-review` skill to inspect the proposal against `solution.md` and active implementation. Pause for explicit user direction on material conflicts or unresolved consequential decisions.
3. Confirm intended scope and acceptance criteria. When implementation is requested, obtain explicit scope approval before editing unless the user's instruction already clearly approves the exact change.
4. Use the `code-implementation` skill for approved code and focused tests. Preserve unrelated user changes.
5. Use `test-validation` to run all applicable configured checks. Stop before PR actions if any applicable gate fails or cannot be run.
6. Request an independent review from the `code-review` agent after implementation and validation. Give it the user requirements and intended diff; do not pass it implementation-stage conclusions as findings. Do not ask it to edit code. Address blocking findings within approved scope, then rerun affected checks and request another review when the diff changes materially.
7. Use `github-pr` only after approvals, validation, and independent review are complete. Never stage unapproved files, force-push, merge, or enable auto-merge.
8. Report the evidence and status of each stage, including blocked/N/A checks and the final commit/PR status. Do not claim unverified success.
