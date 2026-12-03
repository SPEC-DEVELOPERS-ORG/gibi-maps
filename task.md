# [Project Name] — Task Management & Implementation Plan

**Project:** [Project Name]  
**Project type:** [Web / Mobile / Desktop / API / Data / AI / Other]  
**Version:** 1.0  
**Status:** [Planning / Active / On hold / Completed]  
**Target milestone or release:** [Name and date]

---

## 1. Purpose

This document is the master implementation checklist for **[Project Name]**. It defines the work required to plan, design, build, test, integrate, document, and deliver the project.

### Project overview

[Write a short description of the problem, intended users, proposed solution, and expected outcome.]

### Product scope

**In scope**
- [Capability or deliverable 1]
- [Capability or deliverable 2]
- [Capability or deliverable 3]

**Out of scope**
- [Explicitly excluded capability 1]
- [Explicitly excluded capability 2]

### Core project principle

> [Write one sentence describing the central product or engineering principle that should guide implementation.]

## 2. Status, Priority, and Ownership

### Task status

- `[ ]` Not started
- `[-]` In progress
- `[x]` Completed
- `[!]` Blocked
- `[?]` Needs a decision

### Priority

- **P0 — Critical:** Required for the agreed first usable release.
- **P1 — High:** Important for a complete and reliable release.
- **P2 — Medium:** Valuable, but can follow core functionality.
- **P3 — Low:** Optional improvement or future work.

### Task ownership

Every task should have one accountable owner. Contributors may assist, and shared tasks should explicitly identify everyone involved.

Use `Person 1`, `Person 2`, and so on, or replace them with the actual team members' names.

## 3. Phase 0 — Project Foundation

- [ ] **P0** Create the project repository.
- [ ] **P0** Add `README.md`, `task.md`, `team_assignments.md`, and `git-workflow.md`.
- [ ] **P0** Add `.gitignore` and `.env.example`, if applicable.
- [ ] **P1** Add contribution guidelines, license, and documentation directories.
- [ ] **P1** Configure formatting, linting, and development scripts.
- [ ] **P0** Initialize the required application(s) and services.
- [ ] **P0** Establish shared types, constants, and conventions where needed.
- [ ] **P1** Configure development, testing, and build environments.

### Suggested repository structure

Adapt this example to the project's stack and architecture:

```text
project-name/
├── apps/
│   ├── client/
│   └── server/
├── packages/
│   └── shared/
├── docs/
│   ├── architecture/
│   ├── research/
│   ├── decisions/
│   └── api/
├── scripts/
├── tests/
├── .github/
├── README.md
├── task.md
├── team_assignments.md
└── git-workflow.md
```

Do not create folders that the project does not need.

## 4. Phase 1 — Research & Product Definition

### Problem and user research

- [ ] **P0** Describe the problem being solved.
- [ ] **P0** Identify the target users and their needs.
- [ ] **P0** Gather evidence that the problem exists.
- [ ] **P1** Identify the context in which users experience the problem.
- [ ] **P1** Document current alternatives and limitations.
- [ ] **P1** Define the value the proposed product should provide.

### Requirements

- [ ] **P0** Define functional requirements.
- [ ] **P0** Define non-functional requirements.
- [ ] **P0** Define project constraints and assumptions.
- [ ] **P1** Define measurable success criteria.
- [ ] **P1** Prioritize requirements for the first release.
- [ ] **P1** Record unresolved questions and decisions.

### Research questions

- [ ] What user problem needs to be addressed?
- [ ] What solutions already exist?
- [ ] What are the technical constraints?
- [ ] What are the security and privacy considerations?
- [ ] What performance and reliability are expected?
- [ ] What accessibility or localization needs exist?
- [ ] What assumptions still need validation?

## 5. Phase 2 — Product Planning & UX

### User journey

Document the main journey for the primary user:

```text
User encounters a need
    ↓
User opens the product
    ↓
User completes the main action
    ↓
System processes the request
    ↓
User receives a result
    ↓
User can continue, revise, or finish
```

Replace this generic flow with the actual project's journey.

### Product and UX tasks

- [ ] **P0** Define the main user flows.
- [ ] **P0** Identify required screens, pages, or interfaces.
- [ ] **P0** Define navigation and information hierarchy.
- [ ] **P1** Create wireframes or prototypes.
- [ ] **P1** Define loading, empty, error, and success states.
- [ ] **P1** Consider responsive behavior and accessibility.
- [ ] **P1** Review the proposed UX with the team or target users.

## 6. Phase 3 — Architecture & Technical Design

- [ ] **P0** Choose the project architecture.
- [ ] **P0** Select the required technologies and services.
- [ ] **P0** Define application and module boundaries.
- [ ] **P0** Define how components communicate.
- [ ] **P0** Design the data model.
- [ ] **P0** Define API or interface contracts.
- [ ] **P1** Identify external dependencies and integrations.
- [ ] **P1** Document security and privacy boundaries.
- [ ] **P1** Record important technical decisions.

### Architecture record

```text
Project architecture:
[Describe the chosen architecture]

Applications / services:
[List the applications and services]

Main components:
[List the major components and their responsibilities]

Communication:
[Describe API calls, events, queues, or other communication]

Data storage:
[Describe the databases or storage systems]

External integrations:
[List providers and integrations]

Important constraints:
[List technical, operational, or compliance constraints]
```

## 7. Phase 4 — Data Model & Shared Contracts

- [ ] **P0** Identify the main data entities.
- [ ] **P0** Define relationships and ownership.
- [ ] **P0** Define validation rules.
- [ ] **P0** Define shared types and interfaces.
- [ ] **P0** Define API request and response structures.
- [ ] **P1** Define error formats and status codes.
- [ ] **P1** Define migrations and seed data, if needed.
- [ ] **P1** Document changes that affect dependent components.

Example conceptual model:

```text
MainEntity
├── id
├── requiredFields
├── optionalFields
├── relationships
├── createdAt
└── updatedAt
```

Replace this with the actual project data model.

## 8. Phase 5 — Core Business Logic

- [ ] **P0** Identify the core operations the system must support.
- [ ] **P0** Define business rules and validation.
- [ ] **P0** Implement the main service or domain logic.
- [ ] **P0** Handle invalid and incomplete input.
- [ ] **P0** Handle important edge cases.
- [ ] **P1** Add audit or activity records where needed.
- [ ] **P1** Document assumptions and limitations.

For each major operation, define:

```text
Operation:
Purpose:
Input:
Validation:
Processing:
Output:
Possible errors:
Acceptance criteria:
```

## 9. Phase 6 — Backend / Core Services

Adapt this phase if the project does not have a backend.

- [ ] **P0** Initialize the server or core service.
- [ ] **P0** Configure environment variables.
- [ ] **P0** Configure database or storage connections.
- [ ] **P0** Implement the required modules/services.
- [ ] **P0** Implement API endpoints or service interfaces.
- [ ] **P0** Add request/input validation.
- [ ] **P0** Add centralized error handling.
- [ ] **P1** Add authentication and authorization if required.
- [ ] **P1** Add logging and monitoring.
- [ ] **P1** Document setup and service usage.

### API planning template

| Method | Endpoint | Purpose | Owner | Status |
|---|---|---|---|---|
| [GET/POST/etc.] | `/api/example` | [Description] | [Person] | [Status] |
| [GET/POST/etc.] | `/api/example/:id` | [Description] | [Person] | [Status] |

## 10. Phase 7 — Frontend / Client Application

Adapt this phase to web, mobile, desktop, or another client.

- [ ] **P0** Initialize the client application.
- [ ] **P0** Configure routing or navigation.
- [ ] **P0** Establish reusable components.
- [ ] **P0** Implement the primary user flow.
- [ ] **P0** Connect the client to required services.
- [ ] **P0** Implement loading and error states.
- [ ] **P1** Implement responsive layouts.
- [ ] **P1** Improve accessibility.
- [ ] **P1** Review consistency and usability.

### Screen / interface checklist

- [ ] Main entry screen.
- [ ] Primary workflow.
- [ ] Detail or result view.
- [ ] User/account screens, if required.
- [ ] Settings, if required.
- [ ] Empty states.
- [ ] Loading states.
- [ ] Error and recovery states.

Replace this checklist with the actual screens or interfaces required.

## 11. Phase 8 — Integrations & Real-Time Features

Use this phase only where applicable.

- [ ] **P0** Identify external services and integration requirements.
- [ ] **P0** Review provider documentation and limitations.
- [ ] **P0** Define integration contracts.
- [ ] **P0** Implement the required integration.
- [ ] **P0** Protect credentials and secrets.
- [ ] **P1** Handle timeouts, retries, and provider errors.
- [ ] **P1** Handle duplicate or delayed events where relevant.
- [ ] **P1** Document fallback behavior.

For real-time or event-driven systems:

- [ ] Define event names and payloads.
- [ ] Define publishers and consumers.
- [ ] Handle reconnects and stale sessions.
- [ ] Test event ordering and duplicate delivery.

## 12. Phase 9 — Authentication, Security & Privacy

Adapt to the project's risk and requirements.

- [ ] **P0** Identify sensitive data and protected operations.
- [ ] **P0** Define authentication requirements.
- [ ] **P0** Define authorization and access rules.
- [ ] **P0** Validate incoming data.
- [ ] **P0** Protect credentials and environment secrets.
- [ ] **P0** Avoid exposing sensitive information in responses or logs.
- [ ] **P1** Review dependency and configuration risks.
- [ ] **P1** Define data retention and deletion requirements.
- [ ] **P1** Review common security threats relevant to the project.

## 13. Phase 10 — Testing

### Unit testing

- [ ] Test core functions and business rules.
- [ ] Test validation.
- [ ] Test error handling.
- [ ] Test important edge cases.

### Integration testing

- [ ] Test communication between components.
- [ ] Test API and service contracts.
- [ ] Test database operations.
- [ ] Test external service integrations.

### End-to-end testing

- [ ] Test the primary user journey.
- [ ] Test important alternative flows.
- [ ] Test permissions and access rules.
- [ ] Test user-visible errors and recovery.

### Failure testing

- [ ] Invalid input.
- [ ] Missing required data.
- [ ] Network interruption.
- [ ] Service timeout.
- [ ] Database or storage failure.
- [ ] Unauthorized access.
- [ ] Unexpected provider response.
- [ ] Duplicate request or event, where relevant.

## 14. Phase 11 — Integration & Quality Review

- [ ] **P0** Connect the major components.
- [ ] **P0** Replace temporary mocks where real integrations are required.
- [ ] **P0** Verify shared contracts.
- [ ] **P0** Run the primary workflow end to end.
- [ ] **P0** Resolve critical integration failures.
- [ ] **P1** Review performance.
- [ ] **P1** Review accessibility and usability.
- [ ] **P1** Review maintainability and technical debt.
- [ ] **P1** Confirm that documentation matches the implementation.

## 15. Phase 12 — Observability & Maintenance

Where applicable, track:

- [ ] Application errors.
- [ ] API or operation latency.
- [ ] Service availability.
- [ ] Failed jobs or background tasks.
- [ ] Integration failures.
- [ ] Resource usage.
- [ ] Important security events.

Avoid collecting or logging unnecessary sensitive user data.

## 16. Phase 13 — Deployment & Release

- [ ] **P0** Choose the deployment environment.
- [ ] **P0** Configure production environment variables and secrets.
- [ ] **P0** Deploy required services.
- [ ] **P0** Configure database and networking.
- [ ] **P0** Verify the deployed application.
- [ ] **P0** Run smoke tests.
- [ ] **P1** Configure backups where required.
- [ ] **P1** Document deployment and rollback steps.
- [ ] **P1** Prepare release notes.

## 17. Phase 14 — CI/CD

Where applicable:

- [ ] Configure automated workflows.
- [ ] Install dependencies.
- [ ] Run formatting and lint checks.
- [ ] Run tests.
- [ ] Build the application.
- [ ] Block merges when required checks fail.
- [ ] Configure deployment automation if appropriate.

## 18. Phase 15 — Documentation

- [ ] Project overview and goals.
- [ ] Installation and setup guide.
- [ ] Environment variable reference.
- [ ] Architecture overview.
- [ ] API or interface documentation.
- [ ] Data model.
- [ ] Testing instructions.
- [ ] Deployment guide.
- [ ] Known limitations.
- [ ] Contribution and Git workflow.

## 19. Phase 16 — Release Readiness

- [ ] Core requirements are implemented.
- [ ] Critical tests pass.
- [ ] No known release-blocking defects remain.
- [ ] Security and access rules are reviewed.
- [ ] Deployment is verified.
- [ ] Documentation is up to date.
- [ ] Backup or rollback plan exists where required.
- [ ] The team has reviewed the release scope.
- [ ] The release version and notes are prepared.

## 20. MVP / First Release Definition

Define the smallest useful version of the product.

**First release must include:**

- [ ] [Core capability 1]
- [ ] [Core capability 2]
- [ ] [Core capability 3]
- [ ] [Required integration]
- [ ] [Required user interface]
- [ ] [Required data handling]
- [ ] [Minimum testing and security requirements]
- [ ] [Deployment or delivery requirement]

**Not included in the first release:**

- [Future capability 1]
- [Future capability 2]
- [Optional enhancement]

Do not expand the first release without reviewing its impact on time, complexity, and quality.

## 21. Definition of Done

A task is complete only when all applicable conditions are met:

1. Implementation, design, or documentation is finished.
2. Acceptance criteria pass.
3. Relevant tests or reviews are completed.
4. Dependencies and limitations are documented.
5. Work is committed and pushed.
6. Related documentation is updated.
7. The work is integrated with dependent components.
8. Another teammate can understand or use the result.

## 22. Daily Team Update

Each contributor updates the team using this format:

```text
Person:
Date:

Yesterday:
- What did I complete?

Today:
- What am I working on?

Blockers:
- What is preventing progress?

Dependencies:
- What do I need from another person?

Evidence:
- Related task, commit, PR, test, or design link.
```

## 23. Priority Rule

Use this as a default order, adjusting it to the project's risks and dependencies:

```text
Requirements and scope
    ↓
Architecture and shared contracts
    ↓
Core functionality
    ↓
Primary user experience
    ↓
Component integration
    ↓
Testing and security
    ↓
Deployment
    ↓
Polish and optional enhancements
```

## 24. Decision Gates

### Gate 1 — Project definition
- [ ] Problem and users are understood.
- [ ] Requirements are documented.
- [ ] First-release scope is approved.

### Gate 2 — Architecture
- [ ] Architecture is agreed.
- [ ] Data model and interfaces are agreed.
- [ ] Responsibilities and dependencies are clear.

### Gate 3 — Core implementation
- [ ] Main components are implemented.
- [ ] Core workflow works locally.
- [ ] Basic tests pass.

### Gate 4 — Integrated product
- [ ] Components communicate correctly.
- [ ] Main user journey works end to end.
- [ ] Critical failures are handled.

### Gate 5 — Release ready
- [ ] Quality checks pass.
- [ ] Deployment is verified.
- [ ] Documentation is complete.
- [ ] Team sign-off is recorded.

## 25. Final Project Principle

> **Build the smallest reliable product that solves the agreed user problem, and make every important decision, task, and contribution traceable.**
