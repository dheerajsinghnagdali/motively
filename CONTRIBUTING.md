# Contributing

## Setup

- Node >= 22.18.0 (required for TypeScript tool configs)
- pnpm (repo pins `packageManager`)

```sh
pnpm bootstrap
```

This installs dependencies from the lockfile, prepares Husky hooks, and runs the full `pnpm check` suite.

## Workspace

pnpm monorepo (`packages/*`). Internal deps use `workspace:` protocol.

Useful commands:

```sh
pnpm build
pnpm test
pnpm typecheck
pnpm lint
pnpm format
pnpm knip
pnpm check
pnpm --filter @motively/core test
```

## Commits

Conventional Commits encouraged (husky runs lint-staged on pre-commit).
Examples: `feat(core): add move op`, `fix(react): stabilize selector`, `chore: update tooling`.

## PRs

- merges: `--no-ff` only. No fast-forward merges.
- keep changes small/focused
- add/update tests
- run `pnpm check` before opening PR
- update docs when API changes
