# Agentic SDLC -- Eight-Stage Multi-Agent Workflow

This document describes the eight stages of the Agentic Software
Development Lifecycle (SDLC). Each stage follows the same structure:
objective, responsible agent, inputs, responsibilities, workflow,
outputs, handoff and controls.

## End-to-end workflow

``` mermaid
flowchart TD
    START([Developer / Jira / GitHub trigger])
    ORCH[Multi-Agent Workflow Orchestrator]
    S1[1. Requirements Analysis<br/>Requirements Agent]
    S2[2. Solution Design<br/>Architecture Agent]
    H1{Human design approval<br/>if significant change}
    S3[3. Development<br/>Coding Agent]
    S4[4. Testing and QA<br/>Testing Agent]
    T{Tests pass?}
    S5[5. Code Review and Security<br/>Review / Security Agent]
    R{Review acceptable?}
    S6[6. Pull Request<br/>Git / PR Agent]
    H2{Human PR approval}
    S7[7. CI/CD and Deployment<br/>DevOps Agent]
    H3{Production release<br/>approval required?}
    S8[8. Production Monitoring<br/>Observability Agent]
    END([Continuous feedback and improvement])

    START --> ORCH --> S1 --> S2 --> H1
    H1 -->|Approved / not required| S3
    H1 -->|Changes requested| S2
    S3 --> S4 --> T
    T -->|No: fix defects| S3
    T -->|Yes| S5 --> R
    R -->|Changes requested| S3
    R -->|Acceptable| S6 --> H2
    H2 -->|Changes requested| S3
    H2 -->|Approved| S7 --> H3
    H3 -->|Approved under release policy| S8
    H3 -->|Hold / rejected| S7
    S8 --> END
    END -. New requirements / incident .-> S1
```

## 1. Requirements Analysis & Discovery

**Responsible agent:** Requirements Agent

### Objective

Translate business requests and user stories into clear, testable
requirements before technical design or implementation begins.

### Inputs

-   Jira epic, story, task or change request.
-   Business requirements and process documentation.
-   User feedback and relevant business rules.
-   Existing product behaviour and related requirements.
-   Known dependencies, constraints and non-functional requirements.

### Agent responsibilities

-   Analyse business requirements and user stories.
-   Identify missing requirements, ambiguity, contradictions and
    dependencies.
-   Ask targeted clarification questions when essential information is
    missing.
-   Generate functional specifications and measurable acceptance
    criteria.
-   Identify business risks, edge cases and failure scenarios.
-   Identify relevant non-functional requirements, such as performance,
    availability, privacy and security.
-   Link requirements to the originating Jira issue and supporting
    evidence.

### Workflow

1.  Retrieve the ticket and relevant supporting documentation.
2.  Extract the business objective, actors, expected behaviour and
    constraints.
3.  Check for ambiguity, missing information and conflicting
    requirements.
4.  Identify dependencies and edge cases.
5.  Draft acceptance criteria in a testable format.
6.  Flag unresolved questions for the product owner or business analyst.
7.  Submit the refined requirements to the orchestrator.

### Outputs

-   Refined requirements.
-   Functional specification.
-   Testable acceptance criteria.
-   Dependencies, assumptions, risks and edge cases.
-   Outstanding clarification questions.

### Handoff to next stage

The orchestrator passes the approved requirements and acceptance
criteria to the Architecture Agent.

### Controls and human involvement

-   The agent must not invent business rules when requirements are
    unclear.
-   A product owner or authorised business representative resolves
    material ambiguities.
-   The original ticket and all requirement changes remain traceable.

------------------------------------------------------------------------

## 2. Solution Design & Architecture

**Responsible agent:** Architecture Agent

### Objective

Determine how the approved requirements should be implemented within the
existing technical architecture, identifying impacts and design risks
before code changes begin.

### Inputs

-   Refined requirements and acceptance criteria from Stage 1.
-   Source code and repository structure.
-   Existing architecture diagrams and technical documentation.
-   `solution.md`, architecture decision records (ADRs) and coding
    standards.
-   API specifications, data models and service dependencies.

### Agent responsibilities

-   Analyse the existing architecture and relevant codebase.
-   Review `solution.md` and technical documentation.
-   Identify impacted services, APIs, UI components, databases and
    integrations.
-   Suggest architecture changes, design patterns and component reuse.
-   Identify security, scalability, reliability and performance
    considerations.
-   Identify backward-compatibility and migration requirements.
-   Produce an implementation plan and identify files or components
    likely to change.

### Workflow

1.  Retrieve the relevant repository, architecture documents and
    technical standards.
2.  Map requirements to existing components and services.
3.  Identify architectural gaps, dependencies and potential conflicts.
4.  Evaluate implementation options and trade-offs.
5.  Prepare the proposed design and implementation plan.
6.  Compare proposed changes with `solution.md` and existing ADRs.
7.  Request human approval for significant architectural or data-model
    changes.
8.  Pass the approved design to the Coding Agent.

### Outputs

-   Technical design proposal.
-   Impact analysis and affected components.
-   Implementation plan and task breakdown.
-   Security, performance and scalability considerations.
-   Required architecture documentation or ADR updates.
-   Human approval record where applicable.

### Handoff to next stage

The approved design, implementation plan and relevant codebase context
are passed to the Coding Agent.

### Controls and human involvement

-   Significant architecture changes require approval from an authorised
    technical lead or architect.
-   The agent must explain design trade-offs rather than silently
    changing architectural standards.
-   Approved changes to `solution.md` and ADRs should be
    version-controlled.

------------------------------------------------------------------------

## 3. Development & Implementation

**Responsible agent:** Coding Agent

### Objective

Implement the approved technical design while following repository
conventions, engineering standards and security requirements.

### Inputs

-   Approved technical design and implementation plan from Stage 2.
-   Refined requirements and acceptance criteria.
-   Relevant source code, shared components and libraries.
-   Repository coding standards and contribution guidelines.
-   Existing test patterns and development scripts.

### Agent responsibilities

-   Generate and modify application code.
-   Implement APIs, UI components, business logic and database changes.
-   Follow established coding standards and architectural patterns.
-   Reuse existing components, utilities and libraries where
    appropriate.
-   Create or update unit tests alongside implementation.
-   Handle errors, validation, logging and edge cases.
-   Keep changes focused on the approved scope.
-   Document assumptions and implementation decisions.

### Workflow

1.  Create or use an isolated development workspace and feature branch.
2.  Read the approved implementation plan and relevant source files.
3.  Implement changes in small, reviewable increments.
4.  Add or update unit tests.
5.  Run relevant local checks, such as formatting, linting and type
    checking.
6.  Review the diff for unintended changes and sensitive data.
7.  Report completed work and any blockers to the orchestrator.

### Outputs

-   Working code changes.
-   Unit tests.
-   Updated documentation or configuration where required.
-   Summary of files changed and implementation decisions.
-   Known limitations or outstanding issues.

### Handoff to next stage

The changed code, test suite and implementation summary are passed to
the Testing Agent.

### Controls and human involvement

-   The Coding Agent operates only within its authorised repository and
    workspace.
-   Secrets, production credentials and customer data must not be
    exposed to the agent.
-   Changes outside the approved scope are flagged for review.
-   Code is not merged directly into protected branches.

------------------------------------------------------------------------

## 4. Testing & Quality Assurance

**Responsible agent:** Testing Agent

### Objective

Verify that the implementation satisfies the acceptance criteria and
does not introduce regressions or unacceptable quality risks.

### Inputs

-   Code changes and unit tests from Stage 3.
-   Refined requirements and acceptance criteria.
-   Approved technical design.
-   Existing automated test suites and test data.
-   Repository quality gates and test coverage expectations.

### Agent responsibilities

-   Generate and execute relevant unit tests.
-   Execute integration and API tests.
-   Perform regression and end-to-end testing where applicable.
-   Validate expected and negative scenarios against acceptance
    criteria.
-   Identify defects, flaky tests and missing test coverage.
-   Suggest fixes and provide reproducible failure details.
-   Produce a test and quality report.

### Workflow

1.  Identify test scenarios from acceptance criteria and implementation
    changes.
2.  Select or generate appropriate test cases.
3.  Execute unit, integration, API, regression and E2E tests as
    appropriate.
4.  Collect test results, logs, coverage and failure details.
5.  Distinguish implementation defects from environment or
    test-infrastructure failures.
6.  Report failures with reproducible steps and suggested remediation.
7.  Return failed work to the Coding Agent; otherwise, pass evidence to
    the Review / Security Agent.

### Outputs

-   Test execution report.
-   Pass/fail results and failure evidence.
-   Acceptance-criteria traceability.
-   Test coverage information.
-   Defect list and recommended fixes.
-   Quality assessment.

### Handoff to next stage

When required tests pass, the Testing Agent provides the code and test
evidence to the Review / Security Agent. Failed tests return the
workflow to the Coding Agent.

### Controls and human involvement

-   Build, test and coverage results must come from actual execution,
    not model-generated claims.
-   Test data must be synthetic or appropriately protected.
-   Flaky tests and infrastructure failures must be identified
    separately from product defects.
-   Required quality gates cannot be bypassed by an agent.

------------------------------------------------------------------------

## 5. Code Review & Security

**Responsible agent:** Review / Security Agent

### Objective

Independently assess code quality, maintainability, security and
operational risks before the change is submitted for merge.

### Inputs

-   Proposed code changes and diff.
-   Approved technical design and implementation plan.
-   Requirements and acceptance criteria.
-   Test results and quality report from Stage 4.
-   Security policies, coding standards and dependency policies.

### Agent responsibilities

-   Review code quality, readability and maintainability.
-   Identify security vulnerabilities and unsafe coding patterns.
-   Detect performance, reliability and scalability issues.
-   Check coding standards and architectural consistency.
-   Review dependencies for vulnerabilities, licence obligations and
    unnecessary additions.
-   Check for secrets, sensitive information and unsafe configuration
    changes.
-   Assess whether tests adequately cover the change.
-   Produce review comments and an approval recommendation.

### Workflow

1.  Inspect the complete change diff and associated context.
2.  Compare implementation with the approved design and requirements.
3.  Run or inspect outputs from approved security and quality scanners.
4.  Assess security, performance, maintainability and dependency risks.
5.  Classify findings by severity and explain their impact.
6.  Return actionable findings to the Coding Agent when remediation is
    required.
7.  Provide an approval recommendation when findings are resolved or
    accepted through the authorised process.

### Outputs

-   Review comments.
-   Security and quality findings with severity.
-   Dependency and licence assessment.
-   Remediation recommendations.
-   Approval recommendation and evidence.

### Handoff to next stage

The reviewed change and findings summary are passed to the Git / PR
Agent when review conditions are satisfied.

### Controls and human involvement

-   The agent's approval recommendation does not replace mandatory human
    code-owner approval.
-   Critical security findings block progression until resolved or
    formally risk-accepted.
-   Security scanners and policy checks provide deterministic evidence
    where available.
-   Risk acceptance must be recorded by an authorised person.

------------------------------------------------------------------------

## 6. Pull Request & Version Control

**Responsible agent:** Git / PR Agent

### Objective

Package the validated change into a traceable pull request that is ready
for human review and the organisation's normal merge process.

### Inputs

-   Reviewed code changes.
-   Requirements and acceptance criteria.
-   Test results and quality report.
-   Review comments and security findings.
-   Jira issue identifier and repository contribution rules.

### Agent responsibilities

-   Create or verify the feature branch.
-   Prepare meaningful commits and commit messages.
-   Generate a clear PR title and description.
-   Link the Jira ticket and relevant requirements.
-   Summarise implementation decisions, affected components and risks.
-   Include test results, validation evidence and known limitations.
-   Request appropriate reviewers and track review status.

### Workflow

1.  Verify that the expected changes and validation evidence are
    available.
2.  Check branch naming and repository contribution conventions.
3.  Create commits with meaningful messages.
4.  Push the branch to the approved GitHub repository.
5.  Create the pull request using the approved integration.
6.  Populate the PR description with context, Jira links, test evidence
    and risks.
7.  Request required reviewers and checks.
8.  Track approval and requested changes; route code changes back
    through testing and review.

### Outputs

-   Feature branch and commits.
-   Pull request with Jira and acceptance-criteria links.
-   Test and security evidence.
-   Reviewer requests and PR status.
-   PR ready for human review and merge.

### Handoff to next stage

After the required human approvals and repository checks, the
orchestrator allows the DevOps Agent to proceed with the authorised
CI/CD workflow.

### Controls and human involvement

-   The agent must not bypass branch protection, required checks or
    code-owner review.
-   PR creation and PR merging are separate permissions.
-   Merge authority remains with the designated human or approved
    repository policy.
-   The agent must not mark its own work as human-approved.

------------------------------------------------------------------------

## 7. CI/CD & Deployment

**Responsible agent:** DevOps Agent

### Objective

Build, validate and deploy the approved application change through
controlled environments, following existing release and
change-management policies.

### Inputs

-   Approved pull request and merged change, where required by the
    release process.
-   CI/CD pipeline configuration.
-   Build and test requirements.
-   Container and deployment configuration.
-   Environment-specific release policies and approval records.
-   Health checks, rollback procedures and operational runbooks.

### Agent responsibilities

-   Trigger or monitor CI/CD pipelines.
-   Build and validate application artefacts and Docker images.
-   Publish artefacts to approved registries.
-   Deploy to development, test or staging environments.
-   Coordinate production deployment only when authorised.
-   Validate deployment health and key service indicators.
-   Analyse pipeline or deployment failures.
-   Recommend or initiate rollback only within explicitly granted
    permissions.

### Workflow

1.  Verify the required PR, merge and release approvals.
2.  Trigger the approved CI/CD pipeline.
3.  Execute build, test, security and artefact validation stages.
4.  Build and publish the container image or deployment artefact.
5.  Deploy to the next authorised environment.
6.  Run health checks and smoke tests.
7.  Evaluate deployment results against release criteria.
8.  Request production approval where required.
9.  Deploy to production under the organisation's release policy.
10. Recommend rollback or execute an authorised rollback if health
    checks fail.

### Outputs

-   Build and pipeline execution results.
-   Versioned deployment artefacts.
-   Deployment status and environment details.
-   Health-check and smoke-test evidence.
-   Rollback recommendation or execution record.
-   Release audit trail.

### Handoff to next stage

Deployment details, release version and operational evidence are passed
to the Observability Agent for production monitoring.

### Controls and human involvement

-   Deployment permissions must be environment-specific and
    least-privilege.
-   Production deployment must follow change-management and approval
    policies.
-   The agent must not bypass release freezes, segregation of duties or
    required checks.
-   Rollback actions must be controlled, auditable and safe to execute.

------------------------------------------------------------------------

## 8. Production Monitoring & Feedback

**Responsible agent:** Observability Agent

### Objective

Monitor the deployed change, detect operational issues and feed
production learnings back into the engineering lifecycle.

### Inputs

-   Deployment version and release metadata from Stage 7.
-   Application logs, metrics and distributed traces.
-   Service-level indicators and objectives.
-   Alerts, incidents and operational runbooks.
-   Historical production behaviour and known failure patterns.

### Agent responsibilities

-   Monitor logs, metrics and distributed traces.
-   Identify anomalies, error spikes and performance degradation.
-   Correlate production symptoms with recent deployments and changes.
-   Analyse production errors and identify likely causes.
-   Suggest fixes and create incident tickets when appropriate.
-   Recommend rollback or mitigation actions based on evidence.
-   Identify recurring issues and opportunities to improve requirements,
    tests or architecture.
-   Feed approved learnings into future development workflows.

### Workflow

1.  Associate the deployed version with its release and change records.
2.  Observe service health, logs, metrics and traces.
3.  Detect anomalies against established thresholds and baselines.
4.  Correlate alerts with recent changes and related dependencies.
5.  Summarise evidence and propose likely causes.
6.  Create or update an incident ticket through approved integrations.
7.  Recommend mitigation, rollback or a follow-up engineering change.
8.  Feed validated learnings into the Requirements Agent and engineering
    knowledge base.

### Outputs

-   Monitoring and service-health insights.
-   Anomaly and incident summaries.
-   Root-cause hypotheses with supporting telemetry.
-   Incident tickets and recommended actions.
-   Follow-up requirements and continuous-improvement suggestions.

### Handoff and feedback loop

Production incidents, recurring defects and improvement opportunities
can initiate a new workflow at Stage 1. This creates a continuous
feedback loop from production into requirements, design, implementation
and testing.

### Controls and human involvement

-   The agent should use read-only monitoring access by default.
-   Customer and claims information must be protected and redacted where
    appropriate.
-   Incident severity, customer impact and remediation actions must
    follow operational policies.
-   Rollback, customer-impacting changes and incident closure require
    the appropriate human or automated policy authorisation.

------------------------------------------------------------------------

## Cross-cutting platform capabilities

These capabilities support all eight stages rather than belonging to one
agent.

### Workflow orchestration

-   Maintain durable workflow state and stage transitions.
-   Manage dependencies, retries, timeouts, cancellation and recovery.
-   Route tasks and feedback to the appropriate agent.
-   Pause and resume at human approval gates.

### Tool integration

-   Provide controlled access to GitHub, Jira, repositories,
    documentation, CI/CD, security scanners, cloud platforms and
    observability systems.
-   Use MCP or approved APIs as the tool integration layer.
-   Enforce tool-level authentication, authorisation and audit.

### Security and governance

-   Apply enterprise identity, RBAC and least-privilege access.
-   Protect source code, secrets, personal information and claims data.
-   Isolate code execution and test environments.
-   Defend against prompt injection from tickets, documents and
    repository content.
-   Record agent actions, tool calls, decisions and human approvals.

### Observability and evaluation

-   Use OpenTelemetry for end-to-end traces across workflows, agents and
    tools.
-   Maintain golden datasets and evaluations for representative
    engineering tasks.
-   Track model usage, tokens, latency and cost.
-   Track lead time for change, deployment frequency, change failure
    rate, escaped defects and incidents.
-   Evaluate changes to models, prompts, skills and agent logic before
    broad rollout.

## Summary: responsibilities and stage outputs

  --------------------------------------------------------------------------------
                     \# Stage            Agent            Primary output
  --------------------- ---------------- ---------------- ------------------------
                      1 Requirements     Requirements     Refined requirements and
                        Analysis &       Agent            acceptance criteria
                        Discovery                         

                      2 Solution Design  Architecture     Approved technical
                        & Architecture   Agent            design and
                                                          implementation plan

                      3 Development &    Coding Agent     Working code and unit
                        Implementation                    tests

                      4 Testing &        Testing Agent    Test results and quality
                        Quality                           report
                        Assurance                         

                      5 Code Review &    Review /         Review comments and
                        Security         Security Agent   approval recommendation

                      6 Pull Request &   Git / PR Agent   Pull request ready for
                        Version Control                   human review and merge

                      7 CI/CD &          DevOps Agent     Deployment evidence and
                        Deployment                        application health
                                                          status

                      8 Production       Observability    Monitoring insights and
                        Monitoring &     Agent            continuous-improvement
                        Feedback                          feedback
  --------------------------------------------------------------------------------

**Design principle:** The orchestrator coordinates the lifecycle,
specialist agents perform domain-specific reasoning and tasks, reusable
skills provide repeatable procedures, deterministic tools validate
outcomes, and humans retain authority over risk-sensitive decisions.
