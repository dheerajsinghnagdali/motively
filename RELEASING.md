# Releasing

Packages (`@motively/core`, `@motively/react`, `@motively/angular`,
`@motively/svelte`) are versioned and published together — **fixed
(lockstep) versioning**, because the adapters are thin wrappers over core
and are meaningless at mismatched versions. Declaring a bump for any
package bumps all of them to the same version (highest bump wins).

Releases are driven by [Changesets](https://github.com/changesets/changesets)
(`.changeset/config.json`). Authors add a changeset file to any PR that
changes a package; maintainers merge the automated version PR on `main`.

## Channels

| Channel       | npm dist-tag | Version shape   | How produced                              |
| ------------- | ------------ | --------------- | ----------------------------------------- |
| stable        | `latest`     | `1.0.0`         | Merge the Version Packages PR (see below) |
| release cand. | `rc`         | `1.0.0-rc.1`    | Changesets pre mode, tag `rc`             |
| beta          | `beta`       | `1.0.0-beta.0`  | Changesets pre mode, tag `beta`           |
| alpha         | `alpha`      | `1.0.0-alpha.0` | Changesets pre mode, tag `alpha`          |

Prerelease channels (`alpha`/`beta`/`rc`) are one sequence per release:
enter `alpha`, promote to `beta`, then `rc`, then exit for stable.

Consumers install a prerelease with e.g. `pnpm add @motively/core@beta`.
Prereleases never move the `latest` tag.

## Everyday flow

1. In a PR that changes a package, add a changeset:
   `pnpm changeset` (pick packages + bump type; or write the `.md` file
   in `.changeset/` by hand, like `.changeset/initial-release.md`).
2. Merge the PR to `main`.
3. The Release workflow (`.github/workflows/release.yml`) opens/updates a
   **Version Packages** PR with version bumps + changelogs.
4. Merge that PR → the workflow publishes to npm under `latest` and
   creates a GitHub release.

While major is `0`, Changesets follows caret-range semver: a `minor`
changeset is treated as breaking and bumps major (`0.1.0 → 1.0.0`), a
`patch` changeset bumps patch (`0.1.0 → 0.1.1`). So the first minor
release graduates the packages straight to `1.0.0` (the seeded
`.changeset/initial-release.md` does exactly this). From `1.0.0` on,
bumps are literal semver.

## Publishing a prerelease (alpha → beta → rc → stable)

```bash
# On a release branch off main, with pending changesets:
pnpm changeset pre enter alpha   # creates .changeset/pre.json — commit it
pnpm changeset version           # bumps to 1.0.0-alpha.0, updates changelogs
git commit -am "chore: enter alpha pre-release"
git push                         # merge to main -> Release workflow publishes @alpha
```

Repeat with `pnpm changeset pre enter beta`, then `... rc` on the next
release branch (each re-enters pre mode for that tag; use incrementing
numbers via repeated `changeset version` runs: `alpha.0`, `alpha.1`, …).

Promote to stable:

```bash
pnpm changeset pre exit          # commit the updated pre.json
pnpm changeset version           # bumps 1.0.0-rc.1 -> 1.0.0
# merge to main -> Release workflow publishes @latest
```

Never edit `.changeset/pre.json` by hand; it is the source of truth for
which prerelease is active.

## npm setup (one-time)

1. Create an npm automation/granular token with read/write publish rights
   for the `@motively` scope.
2. Add it as the repo secret **`NPM_TOKEN`** (Settings → Secrets →
   Actions). Both workflows read it as `NODE_AUTH_TOKEN`.
3. First publish: scoped packages require `access: public` (already set
   per-package via `publishConfig` and in `.changeset/config.json`).
   The first merged Version Packages PR will publish `1.0.0` (seeded by
   `.changeset/initial-release.md`, a `minor` changeset at `0.x`)
   straight to `latest`; `0.1.0` is skipped unless you publish it
   manually first with e.g.
   `pnpm --filter @motively/core publish` (etc.) from a clean checkout.

## Scripts

| Script                  | Purpose                                              |
| ----------------------- | ---------------------------------------------------- |
| `pnpm changeset`        | Add a changeset (interactive)                        |
| `pnpm changeset status` | Show pending changesets + resulting bumps            |
| `pnpm version-packages` | Apply changesets (bumps + changelogs) — CI does this |
| `pnpm release`          | Publish to npm — CI does this                        |
