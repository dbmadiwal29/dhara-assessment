---
name: solution-review
description: Review a proposed solution against this repository's actual implementation and documented architecture.
argument-hint: Provide or reference the proposed solution/design to review.
agent: agent
---

# Solution Design Review

Review the proposed solution supplied in the current request or context. Do not invent a proposal. If none is provided or identifiable, ask the user to provide it and stop.

## Review workflow

### Phase 1: Review and request approval

1. Read `solution.md` first. Treat it as the intended architectural baseline, not proof of what is implemented.
2. Inspect relevant implementation, configuration, package manifests, repository instructions, and other relevant documentation to establish what actually exists. At minimum, consider:
   - `.github/copilot-instructions.md`
   - `README.md`
   - `package.json`, `client/package.json`, and `server/package.json`
   - `client/src/main.tsx`, `client/src/App.tsx`, `client/src/api.ts`, `client/src/groupBooks.ts`, and `client/src/interfaces.ts`
   - `client/vite.config.ts`
   - `server/src/index.ts`, `server/src/app.ts`, `server/src/services/bookService.ts`, and `server/src/interfaces/`
   - relevant `.env.example` files and TypeScript configuration
3. Follow the actual code and imports. In particular, distinguish active entry points from unimported files such as `* copy.ts` and `* copy.tsx`.
4. Compare the proposal with both the documented design and actual implementation. Clearly label:
   - **Implemented:** confirmed in current source/configuration.
   - **Documented:** stated in `solution.md` or other project docs but not verified in implementation.
   - **Missing/unknown:** not found in the inspected scope; do not assume a technology or capability.
   - **Gap/inconsistency:** a proposal conflicts with an existing decision, implementation, or documentation.
5. Assess relevant functional and non-functional concerns: security, performance, scalability, reliability, error handling, logging/observability, testing, operability, and deployment. Evaluate them in the context of this repository; do not imply that absent infrastructure exists.
6. Identify missing requirements and decisions needed to make the proposal actionable. Separate confirmed facts from assumptions and open questions.
7. Categorize each actionable finding as **Critical**, **High**, **Medium**, or **Low**, using business and technical impact to justify severity. Do not force a finding into every category; say “None” where appropriate.
8. Provide concrete evidence for every finding: repository-relative file references with line numbers where possible, plus the relevant behavior or documentation. Verify references before writing the report. Do not cite generated files, dependencies, or secrets as evidence.
9. Suggest the smallest practical changes that address each finding while aligning with existing implementation and preserving architectural decisions. Mark any recommendation that would intentionally change an existing decision.
10. Create one review report under `reviews/`, creating that directory if necessary. Use a dated, descriptive filename such as `reviews/solution-review-YYYY-MM-DD.md`; if it already exists, choose a unique filename rather than overwrite it.
11. Present the report's key findings and proposed changes to the user. Then stop and wait for explicit approval. Do not implement proposed changes in Phase 1.

During Phase 1, the report is the only file you may create or modify. Do not modify `solution.md`, application source, package manifests, existing configuration, or other project files. Do not modify or create tests as part of the review.

### Phase 2: Apply approved changes only

Proceed only after a clear, explicit approval from the user. Apply only the specific findings or proposed changes they approve; if approval scope is unclear, ask before editing. Do not interpret silence, a request to review, or a request to show recommendations as approval.

- Preserve existing architectural decisions unless the user explicitly approves a specific change to them.
- `solution.md` remains read-only during review. Do not change it merely to make it agree with the proposal or report. A change to it requires separate, explicit approval identifying that document change.
- Do not broaden approved work to adjacent findings. Keep unapproved items as recommendations.
- Follow repository conventions and update directly related documentation or tests only when included in the approved scope.
- Run the smallest relevant validation available in the repository. Report any validation not run and why.
- Summarize exactly what was changed and any remaining unapproved recommendations.

## Repository-specific review context

Use these as starting points to verify, not as substitutes for inspecting the code:

- The application is a two-package TypeScript project: React 18 + Vite in `client/`, and Express in `server/`.
- The browser calls same-origin `/api/books`. Vite proxies `/api` and `/health` to Express during development; Express can serve `client/dist` in production.
- The backend fetches and validates an upstream owner/books response; the frontend separately validates the browser payload and owns grouping, filtering, and sorting.
- The current data flow, API contract, runtime configuration, and available build commands are described in `solution.md`; verify each claim against the relevant source and manifests.
- The server currently uses Helmet and `express-rate-limit`, has a `/health` endpoint, upstream timeout handling, and Express error handling. Inspect the concrete implementation and response behavior before judging it.
- The repository has strict TypeScript configuration. Server relative imports use NodeNext-compatible `.js` specifiers.
- Do not assume a database, authentication/authorization, test framework, CI/CD pipeline, container setup, external observability platform, or deployment platform. Confirm whether any exist in the relevant repository scope; report absence as a documentation/implementation gap only when relevant to the proposal.
- `README.md` and `solution.md` may not fully agree with current code. Report discrepancies with evidence instead of silently choosing one as implemented truth.
- Do not read or reproduce secret values from `.env` files. Use `.env.example` for configuration names and inspect implementation without disclosing credentials.

## Report format

Write the report in Markdown with this structure:

```markdown
# Solution Design Review: <proposal name>

- Review date: <YYYY-MM-DD>
- Proposal reviewed: <source or concise description>
- Scope inspected: <relevant areas/files>

## Executive summary
<Overall assessment and any important limits of the review>

## Repository baseline
<Implemented, documented, missing/unknown, and relevant documentation inconsistencies>

## Findings

### Critical
<Finding IDs, or “None”>

### High
<Finding IDs, or “None”>

### Medium
<Finding IDs, or “None”>

### Low
<Finding IDs, or “None”>

For each finding include:
- **ID and title**
- **Evidence:** verified repository-relative file references and line numbers
- **Current state:** implemented/documented/missing/unknown
- **Business impact**
- **Technical impact**
- **Recommendation:** aligned change and any architectural decision it would alter

## Missing requirements and decisions
<Open questions, assumptions, and who/what must decide>

## Proposed changes
<Specific, bounded changes mapped to finding IDs; distinguish changes that preserve architecture from intentional architecture changes>

## Approval required
<Explicit checklist the user can approve or decline; no changes have been applied>
```

Keep the report evidence-based and actionable. If no issue is found in an area, state that it was reviewed and no material gap was identified; do not manufacture findings.
