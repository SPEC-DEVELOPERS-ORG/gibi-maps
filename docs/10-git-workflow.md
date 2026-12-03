# 10 · Git and review workflow

Use one protected `main` branch after the Git repository is set up. Feature branches start from updated `main` and usually cover one ticket. GitHub is the proposed hosting setup for the workflow and CI examples below. The ticket and its file ownership come from the [task backlog](09-task-backlog.md).

## Starting a ticket

1. Read the ticket, confirm its dependencies, and check the listed files against the [ownership map](08-team-assignments.md).
2. Update `main`, then create a task branch. Example for Yanet’s map ticket.

   ```bash
   git switch main
   git pull --ff-only origin main
   git switch -c feat/gm-06-campus-map
   ```

3. Use short, focused commits, for example `feat(map): render campus viewport`. Use synthetic fixtures in development and screenshots. Keep environment secrets, institution evidence, approvals, and real staging artifacts out of commits.
4. If the ticket needs another person’s file, ask that owner to make the change or agree on who will edit it. For campus or place route wiring, ask Edom. For types or app config, ask Abdisa. For server reads and publication, ask Salahadin.

## Open a pull request

- Include the task ID in the title and link the ticket in the description.
- Summarize behavior, dependencies, and any shared contract change.
- List the requirement IDs and record checks run. For UI changes, show the relevant states using fictional data.
- Request **Abdisa** as the main reviewer. **Salahadin** reviews PRs authored by Abdisa. A paired teammate can provide an additional review.
- Keep an unfinished PR in draft. Once CI passes, the reviewer approves, and review comments are resolved, squash-merge into `main` using the repository’s merge controls.

## Ready to merge

The owner can demonstrate the ticket’s acceptance criteria, checks pass, and the changes stay within the agreed file ownership and public data contract. For route or publication changes, test the real entry point and record observable results. Keep requirements and verification docs in sync when behavior changes. For a conflict in someone else’s file, work through the resolution with that owner before merging.
