---
name: code-implementation
description: Implements an explicitly approved software change and focused tests while preserving repository conventions and unrelated work.
---

# Implement approved changes

1. Confirm the user's requested outcome and the approved scope. If implementation approval is missing or unclear, ask before editing.
2. Inspect the relevant implementation, call sites, tests, types, configuration, and repository conventions before changing files.
3. Preserve existing behavior unless the request explicitly changes it. Make surgical changes and keep directly dependent call sites and documentation consistent.
4. Reuse existing helpers and patterns. Preserve type safety, surface failures through repository-standard errors, and avoid unrelated refactoring.
5. Add or update focused tests for introduced behavior and meaningful edge cases using the existing test framework. Do not add a framework or dependencies without asking.
6. Preserve unrelated staged, unstaged, and untracked work. Do not stage or commit files unless separately approved.
7. Summarize files changed, behavior changed, tests added, and any validation not run. Leave validation execution to the `test-validation` skill unless explicitly combined by the user.
