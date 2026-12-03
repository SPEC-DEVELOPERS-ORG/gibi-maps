# Project Team — Git Workflow & Collaboration Standard

**Project:** [Project Name]  
**Repository:** [Repository URL]  
**Version:** 1.0  
**Last updated:** [Date]

---

## 1. Purpose

This document defines how the project team uses Git and GitHub (or an equivalent Git platform) to collaborate safely and consistently.

Goals:

- Keep the main branch stable.
- Make changes traceable to tasks and contributors.
- Prevent accidental overwrites and conflicting work.
- Make reviews predictable and efficient.
- Keep the project easy to maintain and release.
- Make rollback possible when necessary.

Adapt the examples to the project's repository structure and tools.

## 2. Branch Structure

A typical branch structure:

```text
main
├── feat/...
├── fix/...
├── refactor/...
├── docs/...
├── test/...
└── chore/...
```

`main` is the stable integration or release branch.

Rules:

- Do not develop directly on `main`.
- Do not force-push to `main`.
- Do not merge unfinished work.
- Keep `main` in a buildable, usable state.
- Use a separate branch for each meaningful task or change.

## 3. Branch Naming

Use lowercase kebab-case.

| Branch type | Purpose | Example |
|---|---|---|
| `feat/` | New functionality | `feat/user-registration` |
| `fix/` | Bug fixes | `fix/login-validation` |
| `refactor/` | Internal restructuring | `refactor/auth-service` |
| `docs/` | Documentation | `docs/api-guide` |
| `test/` | Tests | `test/payment-validation` |
| `chore/` | Tooling and maintenance | `chore/configure-ci` |

Use a short description that identifies the task. Avoid vague names such as `work`, `new-branch`, or `updates`.

## 4. Branch Ownership

- Normally, one person is responsible for a task branch.
- Other teammates may contribute when the owner coordinates the work.
- Avoid multiple people independently rewriting the same files or branch.
- Agree on ownership before starting work on shared or high-impact components.

## 5. Create a Branch

Start from the latest `main`:

```bash
git switch main
git pull origin main
git switch -c feat/your-feature
```

Replace `feat/your-feature` with the appropriate branch name.

## 6. Before Starting Work

```bash
git status
git branch
git switch main
git pull origin main
git switch feat/your-feature
```

Confirm that you are on the correct branch and understand the current state of your working directory.

## 7. Commit Convention

Use this format:

```text
type(scope): short description
```

Examples:

```text
feat(auth): add user registration
feat(profile): add profile update endpoint
fix(api): handle missing request fields
refactor(user): simplify account service
test(auth): add token validation tests
docs(api): document user endpoints
chore(ci): configure automated checks
```

### Commit types

| Type | Meaning |
|---|---|
| `feat` | New functionality |
| `fix` | Bug fix |
| `refactor` | Behavior-preserving restructuring |
| `test` | Adding or updating tests |
| `docs` | Documentation changes |
| `chore` | Tooling or maintenance |
| `perf` | Performance improvement |
| `build` | Build or dependency changes |

Avoid unclear messages such as `update`, `changes`, `final`, or `everything`.

## 8. Commit Size

Prefer small, focused commits that represent one logical change.

```text
feat(auth): add user schema
feat(auth): implement registration
test(auth): add registration tests
```

Avoid combining unrelated features, fixes, and documentation into one opaque commit when they can reasonably be separated.

## 9. Task-to-PR Workflow

```text
Task / Issue
    ↓
Create branch
    ↓
Implement change
    ↓
Run local checks
    ↓
Commit
    ↓
Push branch
    ↓
Open Pull Request
    ↓
Review
    ↓
Address feedback
    ↓
Merge
    ↓
Delete branch
```

## 10. Push Changes

First push:

```bash
git push -u origin feat/your-feature
```

Later pushes from the same branch:

```bash
git push
```

## 11. Pull Request Requirements

### Title

Use the commit convention where practical:

```text
feat(auth): implement user registration
```

### Description template

```markdown
## What
What was implemented or changed?

## Why
Which requirement, issue, or problem does this address?

## How
Briefly explain the implementation.

## Testing
What checks or tests were performed? Include results.

## Dependencies
Does this change depend on another task or PR?

## Risks / Notes
Are there limitations, migration steps, or areas that need special attention?

## Related task
Closes #[issue-number]
```

## 12. Pull Request Checklist

- [ ] The project builds successfully.
- [ ] Relevant tests pass.
- [ ] Linting and formatting checks pass, if configured.
- [ ] No secrets or credentials are committed.
- [ ] No unrelated or unnecessary files are included.
- [ ] API, schema, or interface changes are documented.
- [ ] Relevant documentation is updated.
- [ ] Error and edge cases are considered.
- [ ] The PR description is complete.
- [ ] The change meets the task's acceptance criteria.

## 13. Review Rules

At least one other teammate should review meaningful changes before they are merged.

Use additional review for high-impact changes such as:

- Authentication and authorization.
- Database schema or migration changes.
- Shared interfaces and API contracts.
- Security-sensitive functionality.
- Core business logic.
- Payment or other sensitive workflows, where applicable.
- Production configuration and deployment.

Review for correctness, maintainability, security, consistency, tests, and scope. Reviewers should explain requested changes clearly and respectfully.

## 14. Merge Strategy

Use the merge strategy agreed by the team. Squash and merge is a reasonable default for feature branches when it keeps the history readable.

Example:

```text
main
├── feat: add user registration
├── feat: add project dashboard
├── fix: handle invalid input
└── docs: update setup guide
```

Do not merge a PR with unresolved critical review comments or failing required checks.

## 15. Keeping a Feature Branch Updated

Merge the latest `main` into your branch:

```bash
git fetch origin
git switch main
git pull origin main
git switch feat/your-feature
git merge main
```

Alternatively, an experienced developer may rebase:

```bash
git fetch origin
git rebase origin/main
```

Do not rewrite a shared branch without agreement from everyone using it.

## 16. Merge Conflicts

When a conflict occurs:

1. Stop and inspect the conflicting changes.
2. Understand what each change is intended to do.
3. Do not blindly choose `ours` or `theirs`.
4. Resolve the conflict logically.
5. Run relevant tests.
6. Review the final diff.
7. Commit the resolution if required.

Useful commands:

```bash
git status
git diff
```

Ask the relevant teammate for help when the intended behavior is unclear.

## 17. Commands and Actions to Avoid

Never force-push to `main`:

```bash
git push --force origin main
```

Do not use destructive reset, clean, or force-push commands unless you understand exactly what will be lost and have coordinated with affected teammates.

Never commit:

```text
.env
API keys
access tokens
private credentials
database passwords
service secrets
```

If a secret is committed accidentally, removing it in a later commit is not enough. Revoke or rotate the exposed secret and follow the team's incident procedure.

## 18. Environment Variables

Keep local secrets in `.env`. Commit a safe `.env.example` containing variable names and placeholders only.

Example:

```env
PORT=
DATABASE_URL=
AUTH_SECRET=
EXTERNAL_SERVICE_API_KEY=
CLIENT_URL=
```

Use the actual variable names required by the project. Never place real credentials in `.env.example`.

## 19. `.gitignore`

Adapt this example to the project's stack:

```gitignore
node_modules/
.env
.env.*
!.env.example
dist/
build/
coverage/
.DS_Store
*.log
```

Add IDE, framework, language, and operating-system files as needed.

## 20. Issues and Task Tracking

Record significant work in the team's chosen task tracker (for example, GitHub Issues, GitLab Issues, Jira, or another agreed tool).

Useful categories:

```text
feature
bug
research
design
documentation
security
testing
deployment
maintenance
```

A task should include:

- A clear title and goal.
- Context and requirements.
- Acceptance criteria.
- Priority.
- Owner.
- Dependencies or blockers, if any.

Example:

```text
[Feature] Implement user registration

Goal:
Allow a new user to create an account.

Acceptance criteria:
- Required fields are validated.
- Duplicate accounts are handled.
- Successful registration returns the agreed response.
- Relevant tests pass.
```

## 21. Task-to-Code Traceability

Where practical, connect the task, branch, commits, and PR:

```text
Issue #12
    ↓
Branch feat/user-registration
    ↓
Commits
    ↓
PR #18
    ↓
Review and merge
```

Use issue-closing syntax where supported:

```text
Closes #12
```

## 22. Development Records

Record meaningful project decisions and completed work accurately.

A useful record includes:

- Date.
- Contributor.
- Task or feature.
- What changed.
- Why it changed.
- Related issue or PR.
- Important decisions.
- Tests or evidence, where appropriate.

Do not manufacture commits, progress records, test results, or project history. Records must reflect work actually performed.

## 23. Daily Git Routine

At the start of a task:

```bash
git switch main
git pull origin main
git switch -c feat/your-feature
```

During work:

```bash
git status
git diff
```

Commit focused changes:

```bash
git add .
git commit -m "feat(scope): describe the change"
```

Push:

```bash
git push -u origin feat/your-feature
```

Before opening a PR, review the complete diff and run the relevant checks.

## 24. End-of-Day Routine

- [ ] Push work that is ready to share.
- [ ] Make unfinished work identifiable.
- [ ] Use clear commit messages.
- [ ] Update task status.
- [ ] Record blockers.
- [ ] Tell teammates about integration dependencies.
- [ ] Do not leave important work only on one computer.

## 25. Hotfix Workflow

For an urgent production or integration issue:

```text
Identify issue
    ↓
Create fix/short-description
    ↓
Implement focused fix
    ↓
Run relevant tests
    ↓
Open expedited PR
    ↓
Review
    ↓
Merge and verify
```

Follow the same review and safety rules, even when the process is expedited.

## 26. Release Tags

Tag meaningful, verified milestones:

```bash
git tag v0.1.0
git push origin v0.1.0
```

Example milestones:

```text
v0.1.0 — Initial foundation
v0.2.0 — Core functionality
v0.3.0 — Integrated version
v1.0.0 — First stable release
```

Use version numbers and release notes consistently. Only tag genuine releases.

## 27. Recommended Labels

Adapt labels to the project:

```text
priority:p0
priority:p1
priority:p2

type:feature
type:bug
type:research
type:documentation

area:frontend
area:backend
area:database
area:api
area:design
area:testing
area:security
area:deployment

status:blocked
status:in-progress
status:needs-review
status:ready
```

Optional ownership labels:

```text
owner:person-1
owner:person-2
owner:person-3
```

## 28. Shared Files and Interfaces

Coordinate before making major changes to files or components used by multiple contributors, such as:

```text
README.md
task.md
team_assignments.md
git-workflow.md
.env.example
shared types
database schemas
API contracts
configuration files
architecture documents
```

Agree on shared interfaces before parallel implementation begins.

## 29. Shared Type and Contract Strategy

Where practical, maintain one agreed source of truth for shared structures.

Example:

```text
shared/
├── types/
├── constants/
├── enums/
├── schemas/
└── validation/
```

Avoid independently duplicating the same definitions across project components.

## 30. API Contract Rule

Before integrating components that communicate through an API, agree on:

```text
Endpoint
HTTP method
Request parameters/body
Response body
Error format
Authentication requirements
Status codes
Validation rules
```

Document the agreed contract and communicate breaking changes before implementation.

## 31. Integration and Event Rules

For projects with real-time communication or event-driven components:

- Agree on event names and payload structures.
- Document who publishes and consumes each event.
- Define error, retry, duplicate, and reconnection behavior.
- Keep event contracts consistent across components.

Example names:

```text
resource.created
resource.updated
resource.deleted
notification.sent
```

Use names appropriate to the actual project.

## 32. High-Impact Change Rule

Changes to security, data integrity, shared contracts, core business rules, or production infrastructure require extra care.

Before merging:

1. Obtain review from an appropriate teammate.
2. Run relevant tests.
3. Document the change and any migration steps.
4. Confirm dependent components remain compatible.
5. Verify acceptance criteria.

## 33. Definition of Done for Code

A code task is complete when the applicable items are satisfied:

```text
Implementation
    +
Relevant tests
    +
Review
    +
Documentation
    +
Integration
    +
Task traceability
    =
DONE
```

A task is not complete merely because the code was written.

## 34. Repository Protection

Configure the Git platform, where available, so that:

- `main` is protected.
- Pull requests are required.
- Required checks pass before merge.
- Force pushes to protected branches are disabled.
- Review requirements are configured.
- Secret scanning and dependency/security checks are enabled where available.

## 35. Communication Rule

Git is not a substitute for communication.

Tell affected teammates before:

- Changing an API or shared interface.
- Changing a database schema.
- Changing shared types or event payloads.
- Replacing a major dependency.
- Rewriting a shared component.
- Changing architecture or deployment configuration.

## 36. Final Git Principle

> **Make the repository tell the truth about how the product was built.**

A healthy project history should make it possible to follow:

```text
Problem
  ↓
Research and requirements
  ↓
Planning and architecture
  ↓
Implementation
  ↓
Testing
  ↓
Review and iteration
  ↓
Integration
  ↓
Release
```
