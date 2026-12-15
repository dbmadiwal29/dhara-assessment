---
name: grill
description: Assess a user's requested code changes against the current implementation and solution.md, identify conflicts with critical project constraints, and request approval before editing.
---

# Reviewing requested code changes

When a user describes a desired code change in a prompt, assess its implications before changing the code.

1. Read the repository's `solution.md` and identify the documented architecture, contracts, behavior, validation rules, and other source-of-truth constraints relevant to the request.
2. Inspect the current working tree and relevant implementation using read-only commands. For example, use `git status --short`, `git diff`, `Get-Content solution.md`, and targeted `rg` searches or file reads. Treat existing user changes as theirs; do not overwrite or discard them.
3. Compare the requested behavior with both the relevant code and `solution.md`. The active implementation is authoritative for what the application currently does; `solution.md` records its intended architecture and constraints. Do not assume either is current when they conflict: report the discrepancy.
4. If the requested change would violate or invalidate a critical source-of-truth constraint (such as the API/data contract, active entry points, request flow, validation responsibilities, or an explicitly documented business rule), do not make the change. Explain the specific conflict and its likely impact to the user, and ask how they want to proceed.
5. If no such conflict exists, summarize the proposed code changes and their implications, showing a concise diff or file-by-file outline. Ask the user to approve before editing files. Do not imply that code has been changed when only a proposal has been made.
6. After approval, implement only the approved scope and add or update focused unit tests for the changed behavior, including relevant edge cases. Reuse the repository's existing test framework, conventions, and fixtures. Do not write tests that merely restate implementation details or expand scope. If no suitable test setup exists, explain the gap and ask before adding a test framework or dependencies; do not silently skip tests or claim they passed. Update directly related documentation when needed, then run the relevant unit tests and the narrowest other applicable repository validation commands. Report the test and validation results and any remaining differences from `solution.md`.

Use commands to inspect and compare; do not run destructive or code-modifying commands before approval. If the request or the meaning of a critical constraint is ambiguous, ask a focused clarifying question instead of guessing.
