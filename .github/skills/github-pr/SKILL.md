---
name: github-pr
description: Safely prepares a scoped feature branch, commit, push, and pull request after approval and required validation.
---

# Create or locate a pull request

Run this skill only after explicit user authorization to perform the GitHub workflow and after all applicable quality gates pass.

1. Confirm the exact files and acceptance criteria. Review staged, unstaged, and relevant untracked changes; treat all existing changes as user-owned. Exclude unrelated, generated, local environment, and secret-bearing files. Never use `git add -A` or `git add .`.
2. Check changed filenames and content for secrets, credentials, tokens, private keys, and local environment files. Do not expose sensitive values. Stop and notify the user if a secret may already have been committed.
3. Verify GitHub CLI identity with `gh auth status --hostname github.com` and `gh api user --jq .login`. Inspect `git remote get-url origin` and confirm repository, default branch, and permission with `gh repo view --json nameWithOwner,defaultBranchRef,viewerPermission`. Stop if identity or repository does not match the user's intent.
4. Use a feature branch. If on the default branch or detached, create a descriptive branch without overwriting an existing branch and preserve the worktree.
5. Stage only confirmed paths. Review `git diff --cached`, run `git diff --cached --check`, and verify no unrelated changes or secrets are staged. If staged content differs from what was validated, rerun affected checks.
6. Commit with a meaningful message. Push to `origin` without force-pushing. If push is rejected or remote changes are missing locally, stop and ask; never overwrite remote changes.
7. Check whether a PR already exists for the branch. Report its URL if it does; otherwise create a PR against the confirmed default branch. Include implementation summary, acceptance criteria, checks and N/A items, security/dependency results, findings, and the relevant Jira link. If a required Jira ticket cannot be identified, ask; never fabricate one.
8. Report commit, PR URL, authenticated account, validation results, and remaining findings. Never merge the PR, merge branches, enable auto-merge, force-push, or switch credentials.

Do not create a PR if an applicable configured check fails or cannot be run, or if a blocking security/dependency finding remains unresolved.
