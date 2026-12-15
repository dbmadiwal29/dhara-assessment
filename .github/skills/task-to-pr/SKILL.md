---
name: task-to-pr
description: On explicit user invocation, validate local Git changes against solution.md and project quality gates, then commit and open a pull request using the authenticated GitHub CLI account. Never merge the PR.
---

# Coordinate implementation and pull request

Use this workflow only when the user explicitly invokes task-to-pr. Never start it automatically or as a side effect of another task. Coordinate the reusable skills in the sequence below and enforce the approval and quality gates. Never merge the PR, merge branches, or enable auto-merge.

Do not assume every file in the worktree belongs in the task or PR. Treat all pre-existing worktree changes as user-owned.

## Workflow

1. **Scope and inspect.** Confirm the request, acceptance criteria, repository, affected packages, and whether the user wants implementation or review of existing changes. Inspect the worktree, including staged, unstaged, and relevant untracked files. Never overwrite, discard, or silently omit pre-existing changes.
2. **Review the solution.** Use the `solution-review` skill to compare the requested outcome with `solution.md`, active implementation, and relevant configuration. If a critical conflict or unresolved scope decision exists, explain it and pause for explicit user direction. Do not edit code before any required approval.
3. **Implement only approved work.** Use `code-implementation` for scoped implementation and focused tests. Preserve unrelated worktree changes and avoid broad staging.
4. **Validate.** Use `test-validation` to run applicable configured checks for every affected package. A configured applicable check that fails or cannot be run is a blocker; report the command, concise evidence, and next steps.
5. **Independent review.** Request the separate `code-review` agent to review the intended diff and relevant implementation for correctness, security, and maintainability. It must review independently and must not implement fixes. Address findings within the approved scope, then rerun affected checks and request a follow-up review when the diff changes materially.
6. **Create or locate the PR.** Use `github-pr` only after scope is confirmed, all applicable quality gates pass, and required user approvals are explicit. If any gate is blocked, stop before staging, committing, or creating a PR.
7. **Report.** Summarize the changes, approvals, validation results, independent review findings, commit and PR status, and any N/A checks or remaining risks. Never claim a check or GitHub operation succeeded unless verified.

## Approval gates

- Do not infer approval from silence, a request to review, or a request to show a proposal.
- Ask before proceeding when the solution review identifies a material conflict, acceptance criteria are ambiguous, unrelated staged/untracked work makes scope unsafe, or a required issue/ticket reference is unknown.
- Require explicit approval of the intended scope before implementation when the user has not already clearly requested implementation.
- Require explicit approval before significant automatic fixes or any intentional change to documented architecture or business behavior.
- Do not stage or commit unrelated, generated, local environment, or secret-bearing files. Never use `git add -A` or `git add .`.
- A configured, applicable check that fails or cannot be run blocks PR creation. Do not suppress failures, modify tests merely to pass, or add tooling just to turn an unavailable check into a passing one.

The `github-pr` skill owns identity/repository verification, safe feature-branch handling, path-specific staging, staged-diff checks, commit, push, duplicate-PR lookup, and PR reporting. Never force-push, switch credentials, overwrite remote changes, or merge.
