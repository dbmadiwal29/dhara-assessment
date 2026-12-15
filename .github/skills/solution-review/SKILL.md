---
name: solution-review
description: Reviews a proposed solution against the active implementation, architecture, and solution.md, and reports conflicts and approval decisions.
---

# Review the solution

Use this skill to assess a proposed solution before implementation. Do not invent a proposal. If none is provided or identifiable, ask for it and stop.

1. Read `solution.md` and inspect the relevant active code, imports, configuration, package manifests, repository instructions, and documentation. Treat `solution.md` as the intended baseline and source code as evidence of actual behavior.
2. Distinguish implemented behavior, documented intent, unknowns, and inconsistencies. Do not treat absent infrastructure or behavior as present.
3. Compare the proposal against data contracts, request flows, validation responsibilities, business rules, and deployment assumptions. Identify material conflicts and explain impact; do not resolve them by silently changing architecture.
4. Assess relevant correctness, security, performance, reliability, error handling, observability, testing, operability, and deployment considerations. Report only evidence-supported findings.
5. Rank actionable findings Critical, High, Medium, or Low. For each, provide verified file references and line numbers where possible, impacts, and the smallest practical recommendation. State “None” for severity levels with no findings.
6. List open questions and assumptions separately. Do not make decisions on the user's behalf when more than one consequential option exists.
7. Create a dated, uniquely named report under `reviews/` with an executive summary, repository baseline, findings, open decisions, proposed changes, and an explicit approval checklist. Do not overwrite an existing report.
8. Present the key findings and proposed scope, then stop for explicit approval. Do not implement findings during the review.

Keep the review scoped to the proposal. Do not modify application code, tests, package manifests, `solution.md`, or existing configuration during review.
