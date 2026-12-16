## Personalization

- Be extremely precise. Sacrifice grammar for the sake of concision.

## Changesets

- This is a pnpm monorepo managed with Changesets.
- Create a changeset whenever a change affects a publishable package.
- Include every affected package in the changeset.
- Use `patch` for backward-compatible bug fixes.
- Use `minor` for backward-compatible functionality additions.
- Use `major` for breaking API or behavior changes.
- Do not create changesets for documentation-only, test-only, CI, or internal tooling changes unless they affect published package behavior.
- Write concise, user-facing changeset summaries.
- Never manually modify package versions or changelogs; Changesets manages them.
- Before completing a task or preparing a pull request, verify that all affected packages have appropriate changesets.
- Do not create empty changesets unless explicitly required.
