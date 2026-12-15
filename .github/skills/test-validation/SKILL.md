---
name: test-validation
description: Selects and runs deterministic project validation checks and reports commands, results, and limitations.
---

# Validate changes

1. Identify affected packages and the package manager from manifests, lockfiles, and repository configuration. Read relevant scripts and test/build/lint/type/security/coverage configuration.
2. Run applicable configured checks using existing tools: focused tests, integration tests, lint/format checks, type checks, and builds. Prefer the narrowest checks that cover the change, then run broader configured gates when required.
3. Run configured security/dependency checks and the package manager's native audit when a relevant lockfile exists. Do not install new validation or security tooling.
4. Run coverage where configured and report its result. Do not invent thresholds or claim unconfigured coverage.
5. Report each command and its result. Mark checks N/A only when the project does not configure or use them. A configured, applicable check that fails or cannot be run is a blocker for dependent release/PR steps; do not suppress it or claim success.
6. Do not change implementation, tests, package manifests, or configuration to make validation pass. Report failures and evidence so the user or implementation stage can address them.

Never claim a check was run unless its output was observed.
