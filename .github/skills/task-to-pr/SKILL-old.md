---
name: task-to-pr
description: On explicit user invocation, validate local Git changes against solution.md and project quality gates, then commit and open a pull request using the authenticated GitHub CLI account. Never merge the PR.
---

# Review local changes and create a pull request

Run this workflow only when the user explicitly invokes it. Never start it automatically or as a side effect of another task. This workflow ends after creating or locating the PR and reporting its status: never merge the PR, merge branches, or enable auto-merge.

Do not assume that every file in the worktree belongs in the PR. Do not create a PR until all applicable configured quality gates pass.

## Inspect and scope the changes

1. Run `git rev-parse --show-toplevel` and `git status --short --branch`. Review both `git diff` and `git diff --cached`; identify and inspect relevant untracked files. Treat all existing changes as user-owned. Never discard, overwrite, or silently omit them.
2. Read `solution.md`, the implementation relevant to the changes, and the affected project configuration. Compare the requested changes with the documented contracts, architecture, validation responsibilities, and business rules.
3. If a change materially conflicts with `solution.md` or the active implementation, stop before staging or committing. Explain the specific conflict and likely impact, then ask the user for explicit permission to proceed despite it. If permission is declined or unclear, stop without making Git changes.
4. Confirm the exact files and acceptance criteria intended for the PR. Exclude unrelated changes, generated output, and secrets. If staged changes, untracked files, or unclear scope make this unsafe, ask the user. Never use `git add -A` or `git add .` as a shortcut.
5. Identify the package manager from `package.json`, lockfiles, and repository configuration. Read the root and affected package manifests and relevant TypeScript, build, lint, formatting, test, security, and coverage configuration. Identify every affected application and package. If configuration gives conflicting package-manager signals, ask rather than guessing.
6. Check changed content and filenames for accidental secrets, credentials, tokens, private keys, local environment files, and other sensitive data. Do not include or expose sensitive values in output, logs, commits, or the PR. If a secret may have been committed already, stop and notify the user without reproducing it.

## Pre-PR validation and quality gates

Run the checks that are applicable to affected packages, using the repository's existing package manager, scripts, and tools:

1. Run configured lint and formatting checks. Prefer check-only modes; do not apply automatic formatting or fixes without reviewing the resulting diff.
2. Run TypeScript compilation or type checking for affected TypeScript packages. If an affected package's build already performs its type check, that build satisfies this gate.
3. Build each affected application and package.
4. Add or update focused unit tests for changed behavior, including relevant edge cases, using the repository's existing test framework, conventions, and fixtures. Avoid tests that merely restate implementation details or expand scope. Run the relevant configured unit and integration test suites, including the tests added or updated for the change. If no suitable test setup exists, report the gap and ask before adding a framework or dependencies; do not silently skip tests or claim they passed.
5. Run available security and dependency checks, including configured project scripts and the package manager's native audit when a relevant lockfile exists. Do not install new security tooling.
6. Run coverage-enabled tests or reports where configured, review the results, and report coverage.
7. Perform an AI-assisted review of the complete intended diff and relevant implementation. Check for correctness, regressions, error handling, security-sensitive changes, and adherence to project conventions. Record findings; do not claim an independent human or external review.
8. Verify each acceptance criterion from the user's request or linked issue. If criteria are ambiguous or a required ticket cannot be identified, ask before creating the PR; never invent criteria or ticket references.
9. Recheck the complete staged and unstaged changes to ensure all intended changes are in scope and no unrelated changes were included.

A check that is configured and applicable but fails or cannot be run is a blocker: do not create the PR. Report the failing command, relevant concise output, and possible next steps. Mark a check N/A only when the project does not configure or use it, and disclose that status in the PR and final report. Do not skip or suppress failures, modify tests merely to make them pass, or add tooling just to turn an unavailable check into a passing one.

Do not introduce unrelated refactoring. Obtain the user's approval before significant automatic fixes. After any approved fix, review the new diff and rerun every affected check. A blocking security or dependency finding also blocks PR creation until resolved or the user explicitly directs a different course; disclose non-blocking findings.

## Commit and create the PR

Only after all applicable quality gates pass:

1. Verify the GitHub CLI identity and repository:
   - Run `gh auth status --hostname github.com` and `gh api user --jq .login` to identify the authenticated account.
   - Inspect `git remote get-url origin` and use `gh repo view --json nameWithOwner,defaultBranchRef,viewerPermission` to confirm the repository and write access.
   - Use the account already authenticated with `gh`; do not switch accounts or fall back to another credential source. If the account, remote, repository, or permissions do not match the user's intent, stop and ask.
2. Use a feature branch, not the repository's default branch. If currently on the default branch or detached, create a descriptive branch while preserving the worktree. Do not overwrite an existing branch.
3. Stage only the confirmed files by path. Review `git diff --cached`, run `git diff --cached --check`, and ensure the staged content contains no unrelated changes or secrets. If the final staged content differs from what was validated, rerun the affected checks before committing.
4. Prepare a meaningful commit message and commit the reviewed changes.
5. Push the feature branch to `origin` without force-pushing. If the push is rejected or the remote has changes not present locally, stop and ask; never overwrite remote changes or force-push.
6. Check whether a PR already exists for the branch. If one exists, report its URL rather than creating a duplicate. Otherwise create a PR targeting the confirmed default branch. Include:
   - A concise title and implementation summary;
   - Tests, type checks, lint/format checks, and builds run, with results and N/A checks identified;
   - Security and dependency check results and any findings;
   - The relevant Jira ticket link. If no ticket can be identified, ask the user before creating the PR; do not fabricate a link.
7. Report the commit, PR URL, authenticated GitHub account, validation results, N/A checks, and any remaining findings. Report failures clearly and never claim an operation succeeded when it did not.

Never merge the PR, merge branches, enable auto-merge, force-push, or overwrite existing remote changes.
